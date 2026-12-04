# Smart Spell Checker

A spell checker built in C++ using a **Trie** data structure, with a web frontend and a C++ backend server.

## Features

- **Spell Checker**: checks each word against a dictionary of 370,000+ words.
- **Personal Dictionary**: add your own words, like names, that the checker should accept.
- **Analytics**: shows the accuracy of the spell checker.
- **Trie Visualizer**: shows how words are stored in the Trie.
- **Autocomplete**: suggests words as you type a prefix.

## Tech Stack

- C++ (Trie, backend server)
- [cpp-httplib](https://github.com/yhirose/cpp-httplib) for the HTTP server
- HTML, CSS and JavaScript for the frontend

## Project Structure

```
backend/
  Trie.h, Trie.cpp         Trie implementation
  main.cpp                 Command-line version
  server.cpp               Web server (port 8080)
  httplib.h                HTTP library
  dictionary.txt           Main word list
  personal_dictionary.txt  User-added words
frontend/                  Web interface
```

## How to Run

**1. Compile the backend** (Windows, MinGW g++):

```
cd backend
g++ -std=c++14 server.cpp Trie.cpp -o server.exe -lws2_32
```

**2. Start the server:**

```
./server.exe
```

It runs at `http://localhost:8080`.

**3. Open the frontend:** open `frontend/index.html` in your browser (or use VS Code Live Server).

### Command-line version

```
g++ main.cpp Trie.cpp -o spellchecker.exe
./spellchecker.exe
```

## How It Works

Every dictionary word is inserted into a Trie, one letter per node. Looking up a word, or finding every word that starts with a prefix, takes time proportional to the word's length, not the dictionary size. That is why checking and autocomplete stay fast with 370,000+ words.

## Author

Afshaan Fathima S
