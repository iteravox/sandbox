# Iteravox sandbox

A tiny lending library, made up to test automation on GitHub: issues, branches, pull requests, checks, reviews and branch protection. It is not a product. Nobody uses it, and it holds no real data.

**Everything here is invented.** Books are called "First", members are called "member-1". Do not put real names, credentials or private information into code, issues or comments. Automated accounts may open and close issues and pull requests at any time, and the repository may be emptied and filled again.

## Run it

Needs Node.js 26 and nothing else. Node runs the TypeScript files directly, so there is no build.

```bash
npm ci
npm run check
npm start
```

| Address                   | Body                    | Does                         |
| ------------------------- | ----------------------- | ---------------------------- |
| `GET /books`              |                         | Lists all books              |
| `POST /books`             | `{"title":"First"}`     | Adds a book                  |
| `POST /books/{id}/loan`   | `{"member":"member-1"}` | Lends it for 14 days         |
| `DELETE /books/{id}/loan` |                         | Takes it back                |
| `GET /overdue`            |                         | Lists loans that are overdue |

Books are kept in memory, and the server answers only to the computer on which it runs.

## What is tested with it

The [backlog](docs/backlog/README.md) has three bugs that are really in the code and three small features. Each has an acceptance test that fails until the work is done. A person still reviews how it was done:

```bash
npm run acceptance
```

- [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits and pull requests
- [docs/PROTECTION.md](docs/PROTECTION.md): the protection of `main` and `develop`, and how to set it up

## License

[Apache 2.0](LICENSE)
