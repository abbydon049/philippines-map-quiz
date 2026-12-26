# Pulo development workflow

Keep main playable. Start each change on a short-lived branch from the latest main, such as feature/study-mode or fix/map-zoom. Preserve unrelated local edits. Keep separate changes on separate branches.

1. Make small, focused commits. Push the branch to the private origin and open a pull request with the change summary and test results.
2. Follow the README to rebuild and test the offline file. Check the changed behavior and inspect screenshots for visible changes. Leave failing or unverified changes on the branch.
3. Apply hybrid approval. Tested minor fixes may merge without another approval. Ask the owner before merging features, redesigns and major changes, including scoring rules or saved progress. Ask if the impact is unclear.
4. Squash merge eligible changes, confirm main contains the result and remove the merged branch. Revert regressions with a new commit. Preserve shared history and existing release tags.
5. For releases, update package and lockfile versions and CHANGELOG.md. Increment patch for fixes, minor for compatible features and major for breaking changes. Verify a clean clone, tag the tested commit as vX.Y.Z and publish the matching private GitHub release with notes and rebuilt Pulo.html. Verify the attachment.

Keep generated HTML, screenshots, dependency folders, credentials and raw map archives out of Git. Preserve attribution and licenses.
