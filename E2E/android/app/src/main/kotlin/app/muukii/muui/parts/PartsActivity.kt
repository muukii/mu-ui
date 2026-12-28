package app.muukii.muui.parts

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTagsAsResourceId
import mu.design.ActionButton
import mu.design.ActionButtonKind
import mu.design.DS
import mu.design.MuTheme

/** One part at a time, started with the extra `part`. The same names, words and answers as in web and ios. */
class PartsActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    val name = intent.getStringExtra("part")
    setContent {
      MuTheme {
        when (name) {
          "button" -> ButtonPart()
          else -> Text("No part is called \"$name\"", Modifier.safeDrawingPadding())
        }
      }
    }
  }
}

/** A part, and under it what it told the app last. The tests read it there. */
@Composable
private fun Stage(answer: String, content: @Composable () -> Unit) {
  Column(
    Modifier
      .fillMaxSize()
      .background(DS.palette.ground)
      .semantics { testTagsAsResourceId = true }
      .safeDrawingPadding()
      .padding(DS.Space.s16),
    verticalArrangement = Arrangement.spacedBy(DS.Space.s24),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    content()
    Text(answer, Modifier.testTag("answer"), color = DS.palette.ink)
  }
}

@Composable
private fun ButtonPart() {
  var answer by remember { mutableStateOf("Nothing yet") }
  var presses by remember { mutableIntStateOf(0) }
  fun press(label: String): () -> Unit = { answer = "$label ${++presses}" }

  Stage(answer) {
    ActionButton("Save", press("Save"))
    ActionButton("Draft", press("Draft"), kind = ActionButtonKind.Soft)
    ActionButton("Close", press("Close"), kind = ActionButtonKind.Plain)
    ActionButton("Add", press("Add"), kind = ActionButtonKind.Floating, icon = painterResource(android.R.drawable.ic_input_add))
    ActionButton("Not now", press("Not now"), enabled = false)
  }
}
