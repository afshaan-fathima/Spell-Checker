#include "Trie.h"

Node::Node() {
    for(int i = 0; i < 26; i++) {
        child[i] = NULL;
    }

    end = false;
}

Trie::Trie() {
    root = new Node();
}

void Trie::insert(string word) {
    Node* current = root;

    for(int i = 0; i < word.length(); i++) {
        int index = word[i] - 'a';

        if(current->child[index] == NULL) {
            current->child[index] = new Node();
        }

        current = current->child[index];
    }

    current->end = true;
}
bool Trie::search(string word) {
    Node* current = root;

    for(int i = 0; i < word.length(); i++) {
        int index = word[i] - 'a';

        if(current->child[index] == nullptr) {
            return false;
        }

        current = current->child[index];
    }

    return current->end;
}
void Trie::collect(Node* node, string prefix, vector<string>& out, int limit) {
    if ((int)out.size() >= limit) return;

    if (node->end) out.push_back(prefix);

    for (int i = 0; i < 26; i++) {
        if (node->child[i] != nullptr) {
            collect(node->child[i], prefix + char('a' + i), out, limit);
        }
    }
}

vector<string> Trie::startsWith(string prefix, int limit) {
    vector<string> out;
    Node* current = root;

    for (char ch : prefix) {
        int index = ch - 'a';

        if (index < 0 || index >= 26 || current->child[index] == nullptr) {
            return out;
        }

        current = current->child[index];
    }

    collect(current, prefix, out, limit);
    return out;
}