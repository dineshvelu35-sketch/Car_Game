import java.util.Properties

plugins {
    id("com.android.application")
}

// Optional release signing: put keystore.properties next to this project (never commit it).
val keyProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.superapps.indiaxtreme"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.superapps.indiaxtreme"
        minSdk = 24
        targetSdk = 36
        versionCode = 4
        versionName = "0.4.0"
        buildConfigField("String", "SHARE_LINK", "\"${(project.findProperty("shareLink") as String?) ?: ""}\"")
    }

    signingConfigs {
        // A fixed test key kept in the repo, so every test APK installs over the last one. Not for Play.
        getByName("debug") {
            storeFile = rootProject.file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
        if (keyProps.getProperty("storeFile") != null) {
            create("release") {
                storeFile = rootProject.file(keyProps.getProperty("storeFile"))
                storePassword = keyProps.getProperty("storePassword")
                keyAlias = keyProps.getProperty("keyAlias")
                keyPassword = keyProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        getByName("debug") {
            applicationIdSuffix = ".debug"
        }
        getByName("release") {
            isMinifyEnabled = false
            signingConfigs.findByName("release")?.let { signingConfig = it }
        }
    }

    buildFeatures {
        buildConfig = true
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

// the game itself lives in /web and is copied in at build time
val copyGame = tasks.register<Copy>("copyGame") {
    from(rootProject.file("../web"))
    into(layout.projectDirectory.dir("src/main/assets/www"))
}
tasks.named("preBuild") { dependsOn(copyGame) }
