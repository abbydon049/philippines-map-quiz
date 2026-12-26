# Pulo · Philippines Map Quiz

Practise finding Philippine regions, provinces, cities, municipalities and barangays. Choose a study area and click the named place. Each round offers up to ten questions and a review of missed, skipped or assisted places.

## Play offline

Download **Pulo.html** from the [private releases](https://github.com/abbydon049/philippines-map-quiz/releases) and open it in a browser. From a clone, open **index.html** with the other project files alongside it. Neither version needs a server.

Progress stays in browser storage. Switching browsers or moving the file may give you a separate history. Git does not back up your quiz progress.

High scores and averages of the last three rounds are separate for each study level, study area and round length. Cities only has its own records. Older scores without an area and level stay saved but are excluded from these records. My progress counts places learned without hints for the selected area, level and filter across all round lengths. Earlier global progress stays saved separately.

## Build and verify

From the project root, run `python pack.py` with Python 3.10 or newer to generate the single-file **Pulo.html**. The packer uses only the standard library. Edit the source files and rebuild after changes.

For tests, install Node.js 22 or newer, npm and Google Chrome. Run these commands from the project root.

```sh
npm ci
npm run build
npm test
node check.cjs
```

The tests use Chrome offline. They exercise the packaged quiz and the source app. The visual check writes desktop.png and mobile.png. Review them after layout changes.

## Map data and credits

The bundled maps use the Q3 2026 PSGC snapshot from [James Faeldon's Philippines JSON Maps](https://github.com/faeldon/philippines-json-maps/releases/tag/v1.0.0). Boundaries from NAMRIA and PSA via OCHA COD-AB are adapted under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). See [MAP-LICENSE.txt](MAP-LICENSE.txt) for the map project's MIT terms. Plus Jakarta Sans is distributed under the [SIL Open Font License](FONT-LICENSE.txt).

Shapes are simplified for study. Some barangays lack mapped boundaries. Province groupings can include administratively independent cities. NCR districts are study areas.

The converted maps are tracked. Only to refresh them, save the desired release's geojson-medres.zip as maps.zip and run `python build.py`. This replaces maps.js and barangays.js with projected SVG paths. Review parent codes, counts, credits, labels and tests before releasing a new snapshot.

See [AGENTS.md](AGENTS.md) for the workflow and [CHANGELOG.md](CHANGELOG.md) for release notes.

## Android test build

Set JAVA_HOME to JDK 17 and ANDROID_HOME to an Android SDK with platform 35 and Build Tools 35.0.0. Run `python android/build.py` from the project root. It rebuilds the offline file and creates **Pulo.apk** for Android 8 or newer. Use an up-to-date Android System WebView.

Transfer the APK to your phone and open it to install. Progress is separate from browser progress. Keep the local .android-build/debug.jks for updates. This test key is unsuitable for distribution. Before merging, test launch in airplane mode, rotation, map gestures, sound, and progress after reopening.
