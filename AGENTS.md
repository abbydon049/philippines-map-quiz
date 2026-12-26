# Pulo development workflow

Keep main playable. Start each change on a short-lived branch from the latest main, such as feature/study-mode or fix/map-zoom. Preserve unrelated local edits. Keep separate changes on separate branches.

1. Make small, focused commits. Push the branch to the private origin and open a pull request with the change summary and test results.
2. Follow the README to rebuild and test the offline file. Check the changed behavior and inspect screenshots for visible changes. Leave failing or unverified changes on the branch.
3. Apply hybrid approval. Tested minor fixes may merge without another approval. Ask the owner before merging features, redesigns and major changes, including scoring rules or saved progress. Ask if the impact is unclear.
4. Squash merge eligible changes, confirm main contains the result and remove the merged branch. Revert regressions with a new commit. Preserve shared history and existing release tags.
5. For releases, verify the version and changelog already committed on main. Avoid a second bump for the same update. Verify a clean clone, tag the tested commit as vX.Y.Z and publish the matching private GitHub release with notes and rebuilt Pulo.html. Verify the attachment.

Keep generated HTML, screenshots, dependency folders, credentials and raw map archives out of Git. Preserve attribution and licenses.

## Version each update

Before building and testing, choose one bump per pull request based on the highest impact on players. Start from the latest main version. If main's version or the scope changes before merge, recalculate from main and retest.

- **Patch** (1.2.3 → 1.2.4) for fixes, small visual adjustments and performance improvements that preserve existing behavior.
- **Minor** (1.2.3 → 1.3.0) for compatible new features or substantial enhancements, such as a new study mode.
- **Major** (1.2.3 → 2.0.0) for breaking changes, such as removing a supported mode or making existing saved progress unusable.
- **No bump** for documentation, agent instructions, tests or internal maintenance alone when the shipped game is unchanged.

Run `npm version <patch|minor|major> --no-git-tag-version` with the chosen level. Verify that package.json and the root package in package-lock.json match the target version. Include both files and a matching CHANGELOG.md entry in the same pull request. Explain the version decision in the pull request, including any skipped bump. Keep the approval rules above regardless of version level.
