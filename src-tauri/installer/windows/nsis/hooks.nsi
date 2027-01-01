; Ledger custom NSIS installer hooks.
; Included into the default Tauri installer.nsi template via
; bundle.windows.nsis.installerHooks in tauri.conf.json.
; These macros are invoked at well-defined points of the install/uninstall flow.

!macro NSIS_HOOK_PREINSTALL
  ; Nothing to do before file copy; reserved for future pre-install checks.
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ; Post-install: nothing extra; the in-app onboarding handles first-run setup.
!macroend

!macro NSIS_HOOK_PREFINISHPAGE
  ; Remove the "Run application" checkbox from the finish page so the user
  ; is not auto-launched into the onboarding flow from the installer.
  !undef MUI_FINISHPAGE_RUN
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ; Nothing to do before removal.
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ; Nothing to do after removal.
!macroend
