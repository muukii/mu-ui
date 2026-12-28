plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.kotlin.compose)
}

android {
  namespace = "app.muukii.muui.parts"
  compileSdk = 37

  defaultConfig {
    applicationId = "app.muukii.muui.parts"
    minSdk = 26
    targetSdk = 37
    versionCode = 1
    versionName = "1.0"
  }

  buildFeatures { compose = true }

  // The Android version as the skill gives it away, compiled from where it lies.
  sourceSets["main"].kotlin.srcDir("../../../plugins/mu-design-system/skills/mu-design-system/assets/android")
}

dependencies {
  implementation(platform(libs.compose.bom))
  implementation(libs.activity.compose)
  implementation(libs.compose.material3)
  implementation(libs.compose.ui.tooling.preview)
}
