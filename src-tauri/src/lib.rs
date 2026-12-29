#[cfg(windows)]
mod tray;

/// Opens claude.ai in the default browser (for the instructions of "Din poză").
#[tauri::command]
fn open_claude() -> Result<(), String> {
  open_in_browser("https://claude.ai/new")
}

/// Opens a new Google Calendar event in the default browser; no other address is accepted.
#[tauri::command]
fn open_calendar(url: String) -> Result<(), String> {
  if !url.starts_with("https://calendar.google.com/calendar/render?") {
    return Err("address not allowed".into());
  }
  open_in_browser(&url)
}

fn open_in_browser(url: &str) -> Result<(), String> {
  // no shell in between: the `&` of the address stays part of the one argument
  #[cfg(windows)]
  let mut command = std::process::Command::new("rundll32");
  #[cfg(windows)]
  command.arg("url.dll,FileProtocolHandler");
  #[cfg(not(windows))]
  let mut command = std::process::Command::new("xdg-open");
  command.arg(url).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![open_calendar, open_claude])
    // native "Save as" dialogs + writing the chosen file (backups, PNG/SVG exports)
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_fs::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      #[cfg(windows)]
      if let Err(error) = tray::setup(app) {
        log::warn!("Could not set up the notification area icon: {error}");
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
