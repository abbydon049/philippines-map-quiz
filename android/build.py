"""Build a locally signed Pulo APK using the Android SDK and JDK 17."""
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[1])
sdk = Path(os.environ["ANDROID_HOME"])
tools = Path(os.getenv("PULO_BUILD_TOOLS", sdk / "build-tools/35.0.0"))
platform = Path(os.getenv("PULO_ANDROID_JAR", sdk / "platforms/android-35/android.jar"))
jdk = Path(os.environ["JAVA_HOME"]) / "bin"
build = Path(".android-build")
build.mkdir(exist_ok=True)
key = build / "debug.jks"


def run(*args):
    subprocess.run(args, check=True)


run(sys.executable, "pack.py")
with tempfile.TemporaryDirectory(dir=build) as tmp:
    work = Path(tmp)
    assets = work / "assets"
    assets.mkdir()
    shutil.copy("Pulo.html", assets)
    resources = work / "resources.zip"
    raw = work / "raw.apk"
    aligned = work / "aligned.apk"
    run(tools / "aapt2", "compile", "--dir", "android/res", "-o", resources)
    run(tools / "aapt2", "link", "-I", platform, "--manifest", "android/AndroidManifest.xml",
        "-A", assets, "-o", raw, resources)
    run(jdk / "javac", "--release", "8", "-classpath", platform, "-d", work, "android/MainActivity.java")
    run(jdk / "java", "-cp", tools / "lib/d8.jar", "com.android.tools.r8.D8",
        "--lib", platform, "--min-api", "26", "--output", work, *work.rglob("*.class"))
    with zipfile.ZipFile(raw, "a") as apk:
        apk.write(work / "classes.dex", "classes.dex")
    run(tools / "zipalign", "4", raw, aligned)
    if not key.exists():
        run(jdk / "keytool", "-genkeypair", "-keystore", key, "-alias", "debug",
            "-storepass", "android", "-keypass", "android", "-keyalg", "RSA",
            "-validity", "10000", "-dname", "CN=Pulo Test")
    signer = [jdk / "java", "-jar", tools / "lib/apksigner.jar"]
    run(*signer, "sign", "--ks", key, "--ks-pass", "pass:android",
        "--v4-signing-enabled", "false", "--out", work / "Pulo.apk", aligned)
    run(*signer, "verify", "--verbose", work / "Pulo.apk")
    with zipfile.ZipFile(work / "Pulo.apk") as apk:
        if apk.read("assets/Pulo.html") != Path("Pulo.html").read_bytes():
            raise ValueError("Embedded quiz differs from offline build")
    shutil.copyfile(work / "Pulo.apk", "Pulo.apk")
