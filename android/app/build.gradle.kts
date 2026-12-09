import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// 读取签名配置（keystore.properties 已被 .gitignore 忽略，不入库）
val keystoreProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.chronosync.nativebridge"
    compileSdk = 34

    // 网页资产直接引用 monorepo 的 www/（单一来源，无需同步脚本）
    sourceSets {
        getByName("main") {
            assets.srcDirs("../../www")
        }
    }

    defaultConfig {
        applicationId = "com.chronosync.nativebridge"
        minSdk = 24
        targetSdk = 34
        versionCode = 10
        versionName = "2.0.6"
        ndk {
            abiFilters += listOf("arm64-v8a")
        }
    }

    signingConfigs {
        create("release") {
            storeFile = rootProject.file(keystoreProps.getProperty("storeFile") ?: "../chronosync-release.jks")
            storePassword = keystoreProps.getProperty("storePassword")
            keyAlias = keystoreProps.getProperty("keyAlias")
            keyPassword = keystoreProps.getProperty("keyPassword")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    // 原生库解压到磁盘：ffmpeg 需作为可执行文件运行（ProcessBuilder），
    // 必须真实存在于 nativeLibraryDir；默认 extractNativeLibs=false 不解压会导致找不到
    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.webkit:webkit:1.11.0")
}
