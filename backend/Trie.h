#include <string>
#include <vector>
using namespace std;

class Node {
public:
    Node* child[26];
    bool end;

    Node();
};

class Trie {
        
public:
    Node* root;

    Trie();

    void insert(string word);
    bool search(string word);
    void collect(Node* node, string prefix, vector<string>& out, int limit);
    vector<string> startsWith(string prefix, int limit);
};