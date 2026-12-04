#include "Trie.h"
#include "httplib.h"

#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <algorithm>
#include <cctype>
#include <cmath>

using namespace std;
using namespace httplib;


// =====================================================
// ANALYTICS VARIABLES
// =====================================================

int totalChecks = 0;
int totalWords = 0;
int totalErrors = 0;
double totalAccuracy = 0;


// =====================================================
// EDIT DISTANCE
// Damerau-Levenshtein
// Handles:
// insertion
// deletion
// substitution
// adjacent letter swap
// =====================================================

int editDistance(string a, string b) {

    int m = a.length();
    int n = b.length();

    vector<vector<int>> dp(
        m + 1,
        vector<int>(n + 1)
    );

    for (int i = 0; i <= m; i++)
        dp[i][0] = i;

    for (int j = 0; j <= n; j++)
        dp[0][j] = j;


    for (int i = 1; i <= m; i++) {

        for (int j = 1; j <= n; j++) {

            int cost;

            if (a[i - 1] == b[j - 1])
                cost = 0;
            else
                cost = 1;


            dp[i][j] = min({
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            });


            // Adjacent character transposition
            //
            // Example:
            // wtaer -> water
            //
            // t and a are swapped.

            if (
                i > 1 &&
                j > 1 &&
                a[i - 1] == b[j - 2] &&
                a[i - 2] == b[j - 1]
            ) {

                dp[i][j] = min(
                    dp[i][j],
                    dp[i - 2][j - 2] + 1
                );
            }
        }
    }

    return dp[m][n];
}


// =====================================================
// JSON ESCAPE
// =====================================================

string escapeJson(string text) {

    string result;

    for (char ch : text) {

        if (ch == '"') {

            result += "\\\"";
        }

        else if (ch == '\\') {

            result += "\\\\";
        }

        else {

            result += ch;
        }
    }

    return result;
}


// =====================================================
// LOWERCASE
// =====================================================

string toLowerCase(string text) {

    for (char& ch : text) {

        ch = tolower(
            (unsigned char)ch
        );
    }

    return text;
}


// =====================================================
// CHECK IF WORD CONTAINS CHARACTER
// Used to improve suggestion ranking
// =====================================================

int commonCharacters(
    string a,
    string b
) {

    int count = 0;

    vector<bool> used(
        b.length(),
        false
    );


    for (char aChar : a) {

        for (int i = 0; i < (int)b.length(); i++) {

            if (
                !used[i] &&
                aChar == b[i]
            ) {

                used[i] = true;
                count++;

                break;
            }
        }
    }

    return count;
}


// =====================================================
// SUGGESTION STRUCTURE
// =====================================================

struct Suggestion {

    int distance;

    int common;

    string word;
};


// =====================================================
// FIND SUGGESTIONS
// =====================================================

vector<string> findSuggestions(
    string word,
    vector<string>& dictionary
) {

    vector<Suggestion> suggestions;


    for (
        string dictWord :
        dictionary
    ) {

        // Ignore words whose length is too different.

        if (
            abs(
                (int)word.length()
                -
                (int)dictWord.length()
            ) > 2
        ) {

            continue;
        }


        int distance =
            editDistance(
                word,
                dictWord
            );


        if (distance <= 2) {

            int common =
                commonCharacters(
                    word,
                    dictWord
                );


            suggestions.push_back(
                {
                    distance,
                    common,
                    dictWord
                }
            );
        }
    }


    // =================================================
    // SORT SUGGESTIONS
    //
    // First:
    // lower edit distance
    //
    // Second:
    // more common characters
    //
    // Third:
    // alphabetical order
    // =================================================

    sort(
        suggestions.begin(),
        suggestions.end(),
        [](const Suggestion& a,
           const Suggestion& b) {

            if (
                a.distance !=
                b.distance
            ) {

                return
                    a.distance <
                    b.distance;
            }


            if (
                a.common !=
                b.common
            ) {

                return
                    a.common >
                    b.common;
            }


            return
                a.word <
                b.word;
        }
    );


    // =================================================
    // RETURN TOP 5
    // =================================================

    vector<string> result;

    int limit =
        min(
            5,
            (int)suggestions.size()
        );


    for (int i = 0; i < limit; i++) {

        result.push_back(
            suggestions[i].word
        );
    }


    return result;
}


// =====================================================
// CREATE ERROR JSON
// =====================================================

string createErrorJson(
    string word,
    vector<string> suggestions
) {

    string json = "{";


    json += "\"word\":\"";

    json +=
        escapeJson(word);

    json += "\",";


    json += "\"suggestions\":[";


    for (
        int i = 0;
        i < (int)suggestions.size();
        i++
    ) {

        if (i > 0)
            json += ",";


        json += "\"";

        json +=
            escapeJson(
                suggestions[i]
            );

        json += "\"";
    }


    json += "]";

    json += "}";


    return json;
}


// =====================================================
// LOAD DICTIONARIES
// =====================================================

void loadDictionaries(
    Trie& t,
    vector<string>& dictionary
) {

    t = Trie();

    dictionary.clear();


    // =================================================
    // MAIN DICTIONARY
    // =================================================

    ifstream file(
        "dictionary.txt"
    );


    if (!file) {

        cout
            << "WARNING: dictionary.txt "
            << "could not be opened."
            << endl;
    }


    string dictWord;


    while (
        file >>
        dictWord
    ) {

        dictWord =
            toLowerCase(
                dictWord
            );


        if (
            !dictWord.empty()
        ) {

            t.insert(
                dictWord
            );

            dictionary.push_back(
                dictWord
            );
        }
    }


    file.close();


    // =================================================
    // PERSONAL DICTIONARY
    // =================================================

    ifstream personalFile(
        "personal_dictionary.txt"
    );


    string personalWord;


    while (
        personalFile >>
        personalWord
    ) {

        personalWord =
            toLowerCase(
                personalWord
            );


        if (
            !personalWord.empty()
        ) {

            t.insert(
                personalWord
            );

            dictionary.push_back(
                personalWord
            );
        }
    }


    personalFile.close();


    cout
        << "Dictionary loaded: "
        << dictionary.size()
        << " words"
        << endl;
}


// =====================================================
// CHECK TEXT
// =====================================================

string checkText(
    string sentence,
    Trie& t,
    vector<string>& dictionary,
    int& wordCount,
    int& errorCount
) {

    wordCount = 0;

    errorCount = 0;


    string errors = "";

    string word = "";


    // =================================================
    // PROCESS EACH CHARACTER
    // =================================================

    for (
        char ch :
        sentence
    ) {

        if (
            isalpha(
                (unsigned char)ch
            )
        ) {

            word +=
                tolower(
                    (unsigned char)ch
                );
        }

        else {

            if (
                !word.empty()
            ) {

                wordCount++;


                // =================================================
                // CHECK WORD IN TRIE
                // =================================================

                if (
                    !t.search(word)
                ) {

                    errorCount++;


                    vector<string>
                        suggestions =
                        findSuggestions(
                            word,
                            dictionary
                        );


                    if (
                        !errors.empty()
                    ) {

                        errors += ",";
                    }


                    errors +=
                        createErrorJson(
                            word,
                            suggestions
                        );
                }


                word = "";
            }
        }
    }


    // =================================================
    // CHECK LAST WORD
    // =================================================

    if (
        !word.empty()
    ) {

        wordCount++;


        if (
            !t.search(word)
        ) {

            errorCount++;


            vector<string>
                suggestions =
                findSuggestions(
                    word,
                    dictionary
                );


            if (
                !errors.empty()
            ) {

                errors += ",";
            }


            errors +=
                createErrorJson(
                    word,
                    suggestions
                );
        }
    }


    // =================================================
    // CALCULATE ACCURACY
    // =================================================

    double accuracy = 0;


    if (
        wordCount > 0
    ) {

        accuracy =
            (
                (double)(
                    wordCount -
                    errorCount
                )
                /
                wordCount
            )
            * 100;
    }


    // =================================================
    // CREATE JSON RESPONSE
    // =================================================

    string json = "{";


    json +=
        "\"wordCount\":";

    json +=
        to_string(
            wordCount
        );


    json += ",";


    json +=
        "\"characterCount\":";

    json +=
        to_string(
            sentence.length()
        );


    json += ",";


    json +=
        "\"errorCount\":";

    json +=
        to_string(
            errorCount
        );


    json += ",";


    json +=
        "\"accuracy\":";

    json +=
        to_string(
            accuracy
        );


    json += ",";


    json +=
        "\"errors\":[";

    json +=
        errors;

    json += "]";


    json += "}";


    return json;
}


// =====================================================
// MAIN
// =====================================================

int main() {

    Trie t;

    vector<string> dictionary;


    // =================================================
    // LOAD DICTIONARIES
    // =================================================

    loadDictionaries(
        t,
        dictionary
    );


    // =================================================
    // CREATE SERVER
    // =================================================

    Server server;


    // =================================================
    // POST /check
    // =================================================

    server.Post(
        "/check",
        [&](const Request& req,
            Response& res) {

            cout
                << "Received: "
                << req.body
                << endl;


            int wordCount = 0;

            int errorCount = 0;


            string result =
                checkText(
                    req.body,
                    t,
                    dictionary,
                    wordCount,
                    errorCount
                );


            // =================================================
            // ANALYTICS
            // =================================================

            double accuracy = 0;


            if (
                wordCount > 0
            ) {

                accuracy =
                    (
                        (double)(
                            wordCount -
                            errorCount
                        )
                        /
                        wordCount
                    )
                    * 100;
            }


            totalChecks++;

            totalWords +=
                wordCount;

            totalErrors +=
                errorCount;

            totalAccuracy +=
                accuracy;


            // =================================================
            // CORS
            // =================================================

            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );


            res.set_content(
                result,
                "application/json"
            );
        }
    );


    // =====================================================
    // POST /add-word
    // =====================================================

    server.Post(
        "/add-word",
        [&](const Request& req,
            Response& res) {

            string word =
                toLowerCase(
                    req.body
                );


            // Remove spaces/newlines

            string cleanedWord = "";


            for (
                char ch :
                word
            ) {

                if (
                    isalpha(
                        (unsigned char)ch
                    )
                ) {

                    cleanedWord += ch;
                }
            }


            word =
                cleanedWord;


            if (
                word.empty()
            ) {

                res.set_header(
                    "Access-Control-Allow-Origin",
                    "*"
                );


                res.set_content(
                    "{\"success\":false,\"message\":\"Empty word\"}",
                    "application/json"
                );


                return;
            }


            // =================================================
            // CHECK IF ALREADY EXISTS
            // =================================================

            if (
                t.search(word)
            ) {

                res.set_header(
                    "Access-Control-Allow-Origin",
                    "*"
                );


                res.set_content(
                    "{\"success\":false,\"message\":\"Word already exists\"}",
                    "application/json"
                );


                return;
            }


            // =================================================
            // SAVE WORD
            // =================================================

            ofstream personalFile(
                "personal_dictionary.txt",
                ios::app
            );


            personalFile
                << word
                << endl;


            personalFile.close();


            // =================================================
            // ADD TO TRIE
            // =================================================

            t.insert(
                word
            );


            dictionary.push_back(
                word
            );


            cout
                << "Added personal word: "
                << word
                << endl;


            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );


            res.set_content(
                "{\"success\":true,\"message\":\"Word added\"}",
                "application/json"
            );
        }
    );


    // =====================================================
    // GET /dictionary
    // =====================================================

    server.Get(
        "/dictionary",
        [&](const Request& req,
            Response& res) {

            ifstream personalFile(
                "personal_dictionary.txt"
            );


            string word;

            string json = "[";

            bool first = true;


            while (
                personalFile >>
                word
            ) {

                if (!first)
                    json += ",";


                json += "\"";

                json +=
                    escapeJson(
                        word
                    );

                json += "\"";


                first = false;
            }


            personalFile.close();


            json += "]";


            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );


            res.set_content(
                json,
                "application/json"
            );
        }
    );


    // =====================================================
    // DELETE /dictionary
    // =====================================================

    server.Delete(
        "/dictionary",
        [&](const Request& req,
            Response& res) {

            string word =
                toLowerCase(
                    req.body
                );


            if (
                word.empty()
            ) {

                res.set_header(
                    "Access-Control-Allow-Origin",
                    "*"
                );


                res.set_content(
                    "{\"success\":false,\"message\":\"Empty word\"}",
                    "application/json"
                );


                return;
            }


            ifstream input(
                "personal_dictionary.txt"
            );


            vector<string>
                words;


            string currentWord;


            while (
                input >>
                currentWord
            ) {

                currentWord =
                    toLowerCase(
                        currentWord
                    );


                if (
                    currentWord != word
                ) {

                    words.push_back(
                        currentWord
                    );
                }
            }


            input.close();


            // =================================================
            // REWRITE FILE
            // =================================================

            ofstream output(
                "personal_dictionary.txt"
            );


            for (
                string savedWord :
                words
            ) {

                output
                    << savedWord
                    << endl;
            }


            output.close();


            // =================================================
            // RELOAD EVERYTHING
            // =================================================

            loadDictionaries(
                t,
                dictionary
            );


            cout
                << "Removed personal word: "
                << word
                << endl;


            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );


            res.set_content(
                "{\"success\":true,\"message\":\"Word removed\"}",
                "application/json"
            );
        }
    );


    // =====================================================
    // GET /stats
    // =====================================================

    server.Get(
        "/stats",
        [&](const Request& req,
            Response& res) {

            double averageAccuracy = 0;


            if (
                totalChecks > 0
            ) {

                averageAccuracy =
                    totalAccuracy /
                    totalChecks;
            }


            string json = "{";


            json +=
                "\"totalChecks\":";

            json +=
                to_string(
                    totalChecks
                );


            json += ",";


            json +=
                "\"totalWords\":";

            json +=
                to_string(
                    totalWords
                );


            json += ",";


            json +=
                "\"totalErrors\":";

            json +=
                to_string(
                    totalErrors
                );


            json += ",";


            json +=
                "\"averageAccuracy\":";

            json +=
                to_string(
                    averageAccuracy
                );


            json += "}";


            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );


            res.set_content(
                json,
                "application/json"
            );
        }
    );
    server.Get("/autocomplete", [&](const Request& req, Response& res) {
    string clean = "";

    if (req.has_param("prefix")) {
        for (char ch : toLowerCase(req.get_param_value("prefix"))) {
            if (isalpha((unsigned char)ch)) clean += ch;
        }
    }

    // how many letters of the prefix exist in the trie
    int matched = 0;
    Node* current = t.root;

    for (char ch : clean) {
        if (current->child[ch - 'a'] == nullptr) break;
        current = current->child[ch - 'a'];
        matched++;
    }

    vector<string> words;

    if (!clean.empty() && matched == (int)clean.length()) {
        words = t.startsWith(clean, 30);
    }

    string json = "{\"matched\":" + to_string(matched) + ",\"words\":[";

    for (int i = 0; i < (int)words.size(); i++) {
        if (i > 0) json += ",";
        json += "\"" + escapeJson(words[i]) + "\"";
    }

    json += "]}";

    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_content(json, "application/json");
});


    // =====================================================
    // OPTIONS /check
    // =====================================================

    server.Options(
        "/check",
        [](const Request& req,
           Response& res) {

            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );

            res.set_header(
                "Access-Control-Allow-Methods",
                "POST, OPTIONS"
            );

            res.set_header(
                "Access-Control-Allow-Headers",
                "Content-Type"
            );
        }
    );


    // =====================================================
    // OPTIONS /add-word
    // =====================================================

    server.Options(
        "/add-word",
        [](const Request& req,
           Response& res) {

            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );

            res.set_header(
                "Access-Control-Allow-Methods",
                "POST, OPTIONS"
            );

            res.set_header(
                "Access-Control-Allow-Headers",
                "Content-Type"
            );
        }
    );


    // =====================================================
    // OPTIONS /dictionary
    // =====================================================

    server.Options(
        "/dictionary",
        [](const Request& req,
           Response& res) {

            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );

            res.set_header(
                "Access-Control-Allow-Methods",
                "GET, DELETE, OPTIONS"
            );

            res.set_header(
                "Access-Control-Allow-Headers",
                "Content-Type"
            );
        }
    );


    // =====================================================
    // OPTIONS /stats
    // =====================================================

    server.Options(
        "/stats",
        [](const Request& req,
           Response& res) {

            res.set_header(
                "Access-Control-Allow-Origin",
                "*"
            );

            res.set_header(
                "Access-Control-Allow-Methods",
                "GET, OPTIONS"
            );

            res.set_header(
                "Access-Control-Allow-Headers",
                "Content-Type"
            );
        }
    );


    // =====================================================
    // START SERVER
    // =====================================================

    cout
        << "Spell checker backend running..."
        << endl;


    cout
        << "Dictionary words: "
        << dictionary.size()
        << endl;


    cout
        << "http://localhost:8080"
        << endl;


    server.listen(
        "localhost",
        8080
    );


    return 0;
}