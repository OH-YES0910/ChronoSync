pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    // PREFER_SETTINGS 而非 FAIL_ON_PROJECT_REPOS：允许 ~/.gradle/init.gradle 之类的
    // 全局镜像脚本注入仓库（国内网络下常用阿里云镜像），否则会直接构建失败。
    // 本项目自身不在模块里声明仓库，settings 中的声明仍是唯一来源。
    repositoriesMode.set(RepositoriesMode.PREFER_SETTINGS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "ChronoSyncAndroid"
include(":app")
