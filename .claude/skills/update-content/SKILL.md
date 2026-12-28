---
name: update-content
description: Add or change facts in Azeem's portfolio, such as projects, skills, experience, education, products or contact details. Use when Azeem sends new details or asks to add, edit or remove portfolio content.
---

# Update portfolio content

1. Check that every fact comes from Azeem or from the project's own README and docs. Check that links open. Ask about anything missing.
2. Edit the data file: `src/data/<section>.json`. Its shape is defined in `src/types/portfolio.ts`.
3. Edit the matching topic page in `src/data/featured-chats/`, if there is one, and the copy in `src/content/portfolio/<section>.md`.
4. For a project, add `aliases` for other names visitors may type.
5. Search for old wording that the change makes wrong: `grep -rn "<old text>" src backend docs README.md`.
6. Update the tests that list facts, such as `tests/skills.test.ts`, `tests/projects.test.ts`, `tests/contact.test.ts` and `backend/tests/test_chat.py`.
7. Run `npm test`, `npm run build` and `.venv/bin/python -m pytest backend`.
8. Look at the changed topic in a browser.
9. Add a line to `project-management/changelog.md`.
10. Show Azeem the new text, name any placeholders still visible, and ask before publishing.
