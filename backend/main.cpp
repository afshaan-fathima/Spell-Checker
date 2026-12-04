#include "Trie.h"
#include <iostream>
#include <fstream>
#include <cctype>
#include <vector>
#include <algorithm>
#include <utility>
using namespace std;

int editDistance(string a, string b) {
    int m = a.length();
    int n = b.length();

    vector<vector<int>> dp(m + 1, vector<int>(n + 1));

    for (int i = 0; i <= m; i++)
        dp[i][0] = i;

    for (int j = 0; j <= n; j++)
        dp[0][j] = j;

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {

            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            }
            else {
                dp[i][j] = 1 + min({
                    dp[i - 1][j],
                    dp[i][j - 1],
                    dp[i - 1][j - 1]
                });
            }
        }
    }

    return dp[m][n];
}

void checkWord(string word, Trie& t, vector<string>& dictionary,
               int& wordCount, int& errorCount) {

    wordCount++;

    if (t.search(word)) {
        cout << word << " : Correct" << endl;
        return;
    }

    errorCount++;

    cout << word << " : Misspelled" << endl;

    vector<pair<int, string>> suggestions;

    for (string dictWord : dictionary) {

    if (abs((int)word.length() - (int)dictWord.length()) <= 2) {

        int distance = editDistance(word, dictWord);

        if (distance <= 2) {
            suggestions.push_back({distance, dictWord});
        }
    }
}

    sort(suggestions.begin(), suggestions.end());

    if (!suggestions.empty()) {
        cout << "Suggestions: ";

        int count = 0;

        for (auto suggestion : suggestions) {
            cout << suggestion.second;

            count++;

            if (count == 3 || count == suggestions.size())
                break;

            cout << ", ";
        }

        cout << endl;
    }
    else {
        cout << "No close suggestion found" << endl;
    }

    char choice;

    cout << "Add this word to personal dictionary? (y/n): ";
    cin >> choice;

    if (choice == 'y' || choice == 'Y') {

        t.insert(word);
        dictionary.push_back(word);

        ofstream personalFile("personal_dictionary.txt", ios::app);
        personalFile << word << endl;
        personalFile.close();

        cout << word << " added to personal dictionary." << endl;
    }

    cin.ignore();
}

int main() {

    Trie t;
    vector<string> dictionary;

    // Load main dictionary
    ifstream file("dictionary.txt");
    string dictWord;

    if (!file) {
        cout << "Could not open dictionary.txt" << endl;
        return 1;
    }

    while (file >> dictWord) {
        t.insert(dictWord);
        dictionary.push_back(dictWord);
    }

    file.close();

    // Load personal dictionary
    ifstream personalFile("personal_dictionary.txt");
    string personalWord;

    while (personalFile >> personalWord) {
        t.insert(personalWord);
        dictionary.push_back(personalWord);
    }

    personalFile.close();

    // Take sentence
    string sentence;

    cout << "Enter a sentence: ";
    getline(cin, sentence);

    int wordCount = 0;
    int errorCount = 0;
    int characterCount = sentence.length();

    string word;

    // Process sentence character by character
    for (char ch : sentence) {

        if (isalpha(ch)) {
            word += tolower(ch);
        }
        else {
            if (!word.empty()) {

                checkWord(
                    word,
                    t,
                    dictionary,
                    wordCount,
                    errorCount
                );

                word = "";
            }
        }
    }

    // Check last word
    if (!word.empty()) {
        checkWord(
            word,
            t,
            dictionary,
            wordCount,
            errorCount
        );
    }

    // Calculate accuracy
    double accuracy = 0;

    if (wordCount > 0) {
        accuracy = ((double)(wordCount - errorCount) / wordCount) * 100;
    }

    // Display statistics
    cout << endl;
    cout << "----- Statistics -----" << endl;
    cout << "Word count: " << wordCount << endl;
    cout << "Character count: " << characterCount << endl;
    cout << "Errors: " << errorCount << endl;
    cout << "Accuracy: " << accuracy << "%" << endl;

    return 0;
}