# EdgeOS Task 2 — MCP diagnostics

Task 2 incomplete. Connectivity investigation only; no source edits, commit, push or publication.

## Confirmed before browser repair

- Repository: `C:/Users/Administrator/Documents/Websites/edgeos`; origin `https://github.com/EricOsas/edgeos.git`; HEAD `23af875`; working tree clean.
- Chrome DevTools MCP 1.12.0 and Playwright MCP are exposed and respond to requests. Both launch isolated headless Chromium using the same missing executable; neither is configured for a browser extension/client connection.
- Chrome `list_pages` error: `Browser was not found at the configured executablePath (C:/Users/Administrator/AppData/Local/ms-playwright/chromium_headless_shell-1252/chrome-headless-shell-win64/chrome-headless-shell.exe)`.
- Playwright `browser_tabs` error: `Error: async initializeServer: Failed to launch chromium because executable doesn't exist at C:/Users/Administrator/AppData/Local/ms-playwright/chromium_headless_shell-1252/chrome-headless-shell-win64/chrome-headless-shell.exe`.
- Existing Playwright dependency version `1.65.0-alpha-2026-10-30` expects Chromium revision `1252`, Chrome Headless Shell `157.0.8103.15`. Matching browser installer started; no MCP config changes.
- No Design MCP server in Codex global config, checked Claude global/project MCP configs, or exposed tool inventory. Plugin discovery found Product Design and Figma available but not installed. No Design tools can currently be called. No replacement integration or credentials invented.
- Local `C:/Users/Administrator/Documents/Websites/edgeos-design/design-model.yaml` exists; it is not an MCP integration and does not establish a working sidebar transition.
- Diff `e2b8aaf..23af875` changes only `css/app.css` (3 additions, 11 deletions). It removes hover overlay positioning and explicit expanded width constraints. JavaScript event handling is unchanged by that commit. Runtime cause not yet verified.
- Current collapsed logo selectors omit `.shell.rail-pinned`; source defect located, runtime reproduction pending.

## Browser repair and verification

Pending.

## Official procedures consulted

- https://developers.openai.com/codex/mcp
- https://developers.openai.com/codex/cli/reference
- https://playwright.dev/docs/browsers

Existing installer command:

```powershell
& 'C:\Program Files\nodejs\node.exe' 'C:\Users\Administrator\AppData\Roaming\npm\node_modules\@playwright\mcp\node_modules\playwright\cli.js' install chromium --only-shell
```

## Actually exposed MCP namespaces and tools

### artifact_session (3)

- `mcp__artifact_session__js`
- `mcp__artifact_session__js_add_node_module_dir`
- `mcp__artifact_session__js_reset`

### caveman (5)

- `mcp__caveman__caveman_compress`
- `mcp__caveman__caveman_retrieve`
- `mcp__caveman__caveman_stats`
- `mcp__caveman__caveman_toon_decode`
- `mcp__caveman__caveman_toon_encode`

### chrome_devtools (32)

- `mcp__chrome_devtools__click`
- `mcp__chrome_devtools__close_page`
- `mcp__chrome_devtools__drag`
- `mcp__chrome_devtools__emulate`
- `mcp__chrome_devtools__evaluate_script`
- `mcp__chrome_devtools__fill`
- `mcp__chrome_devtools__fill_form`
- `mcp__chrome_devtools__get_console_message`
- `mcp__chrome_devtools__get_css_styles`
- `mcp__chrome_devtools__get_network_request`
- `mcp__chrome_devtools__handle_dialog`
- `mcp__chrome_devtools__hover`
- `mcp__chrome_devtools__lighthouse_audit`
- `mcp__chrome_devtools__list_console_messages`
- `mcp__chrome_devtools__list_network_requests`
- `mcp__chrome_devtools__list_pages`
- `mcp__chrome_devtools__navigate_page`
- `mcp__chrome_devtools__new_page`
- `mcp__chrome_devtools__performance_analyze_insight`
- `mcp__chrome_devtools__performance_start_trace`
- `mcp__chrome_devtools__performance_stop_trace`
- `mcp__chrome_devtools__press_key`
- `mcp__chrome_devtools__resize_page`
- `mcp__chrome_devtools__screencast_start`
- `mcp__chrome_devtools__screencast_stop`
- `mcp__chrome_devtools__select_page`
- `mcp__chrome_devtools__take_heapsnapshot`
- `mcp__chrome_devtools__take_screenshot`
- `mcp__chrome_devtools__take_snapshot`
- `mcp__chrome_devtools__type_text`
- `mcp__chrome_devtools__upload_file`
- `mcp__chrome_devtools__wait_for`

### codex_app (35)

- `mcp__codex_app__archive_worktree`
- `mcp__codex_app__attach_artifact`
- `mcp__codex_app__attach_worktree`
- `mcp__codex_app__automation_update`
- `mcp__codex_app__capture_screen_context`
- `mcp__codex_app__check_app_update`
- `mcp__codex_app__compile_latex_document`
- `mcp__codex_app__create_latex_project`
- `mcp__codex_app__create_thread`
- `mcp__codex_app__create_worktree`
- `mcp__codex_app__end_realtime_voice_call`
- `mcp__codex_app__fork_thread`
- `mcp__codex_app__get_handoff_status`
- `mcp__codex_app__get_worktree_creation_status`
- `mcp__codex_app__handoff_thread`
- `mcp__codex_app__list_archived_threads`
- `mcp__codex_app__list_artifacts`
- `mcp__codex_app__list_projects`
- `mcp__codex_app__list_threads`
- `mcp__codex_app__load_workspace_dependencies`
- `mcp__codex_app__move_thread_to_project`
- `mcp__codex_app__navigate_to_codex_page`
- `mcp__codex_app__open_in_codex`
- `mcp__codex_app__read_thread`
- `mcp__codex_app__read_thread_terminal`
- `mcp__codex_app__remove_artifact`
- `mcp__codex_app__restore_worktree`
- `mcp__codex_app__send_message_to_thread`
- `mcp__codex_app__set_thread_archived`
- `mcp__codex_app__set_thread_pinned`
- `mcp__codex_app__set_thread_read_state`
- `mcp__codex_app__set_thread_title`
- `mcp__codex_app__uninstall_plugin`
- `mcp__codex_app__update_sidebar_preferences`
- `mcp__codex_app__wait_threads`

### codex_apps (115)

- `mcp__codex_apps__codex_document_control_execute_document_command`
- `mcp__codex_apps__codex_document_control_get_document_tool_schemas`
- `mcp__codex_apps__codex_document_control_list_document_sessions`
- `mcp__codex_apps__github_add_comment_to_issue`
- `mcp__codex_apps__github_add_issue_assignees`
- `mcp__codex_apps__github_add_issue_labels`
- `mcp__codex_apps__github_add_reaction_to_issue_comment`
- `mcp__codex_apps__github_add_reaction_to_pr`
- `mcp__codex_apps__github_add_reaction_to_pr_review_comment`
- `mcp__codex_apps__github_add_review_to_pr`
- `mcp__codex_apps__github_compare_commits`
- `mcp__codex_apps__github_convert_pull_request_to_draft`
- `mcp__codex_apps__github_create_blob`
- `mcp__codex_apps__github_create_branch`
- `mcp__codex_apps__github_create_commit`
- `mcp__codex_apps__github_create_file`
- `mcp__codex_apps__github_create_issue`
- `mcp__codex_apps__github_create_pull_request`
- `mcp__codex_apps__github_create_tree`
- `mcp__codex_apps__github_delete_file`
- `mcp__codex_apps__github_dismiss_pull_request_review`
- `mcp__codex_apps__github_download_user_content`
- `mcp__codex_apps__github_download_workflow_artifact`
- `mcp__codex_apps__github_enable_auto_merge`
- `mcp__codex_apps__github_fetch`
- `mcp__codex_apps__github_fetch_blob`
- `mcp__codex_apps__github_fetch_commit`
- `mcp__codex_apps__github_fetch_commit_workflow_runs`
- `mcp__codex_apps__github_fetch_file`
- `mcp__codex_apps__github_fetch_issue`
- `mcp__codex_apps__github_fetch_issue_comments`
- `mcp__codex_apps__github_fetch_pr`
- `mcp__codex_apps__github_fetch_pr_comments`
- `mcp__codex_apps__github_fetch_pr_file_patch`
- `mcp__codex_apps__github_fetch_pr_patch`
- `mcp__codex_apps__github_fetch_workflow_job_logs`
- `mcp__codex_apps__github_fetch_workflow_job_steps`
- `mcp__codex_apps__github_fetch_workflow_run_artifacts`
- `mcp__codex_apps__github_fetch_workflow_run_jobs`
- `mcp__codex_apps__github_get_commit_combined_status`
- `mcp__codex_apps__github_get_issue_comment_reactions`
- `mcp__codex_apps__github_get_pr_diff`
- `mcp__codex_apps__github_get_pr_info`
- `mcp__codex_apps__github_get_pr_reactions`
- `mcp__codex_apps__github_get_pr_review_comment_reactions`
- `mcp__codex_apps__github_get_profile`
- `mcp__codex_apps__github_get_repo`
- `mcp__codex_apps__github_get_repo_collaborator_permission`
- `mcp__codex_apps__github_get_user_login`
- `mcp__codex_apps__github_get_users_recent_prs_in_repo`
- `mcp__codex_apps__github_label_pr`
- `mcp__codex_apps__github_list_installations`
- `mcp__codex_apps__github_list_installed_accounts`
- `mcp__codex_apps__github_list_pr_changed_filenames`
- `mcp__codex_apps__github_list_pull_request_review_threads`
- `mcp__codex_apps__github_list_pull_request_reviews`
- `mcp__codex_apps__github_list_recent_issues`
- `mcp__codex_apps__github_list_repositories`
- `mcp__codex_apps__github_list_repositories_by_affiliation`
- `mcp__codex_apps__github_list_repositories_by_installation`
- `mcp__codex_apps__github_list_user_org_memberships`
- `mcp__codex_apps__github_list_user_orgs`
- `mcp__codex_apps__github_lock_issue_conversation`
- `mcp__codex_apps__github_mark_pull_request_ready_for_review`
- `mcp__codex_apps__github_merge_pull_request`
- `mcp__codex_apps__github_remove_issue_assignees`
- `mcp__codex_apps__github_remove_issue_label`
- `mcp__codex_apps__github_remove_pull_request_reviewers`
- `mcp__codex_apps__github_remove_reaction_from_issue_comment`
- `mcp__codex_apps__github_remove_reaction_from_pr`
- `mcp__codex_apps__github_remove_reaction_from_pr_review_comment`
- `mcp__codex_apps__github_reply_to_review_comment`
- `mcp__codex_apps__github_request_pull_request_reviewers`
- `mcp__codex_apps__github_rerun_failed_workflow_run_jobs`
- `mcp__codex_apps__github_rerun_workflow_job`
- `mcp__codex_apps__github_resolve_review_thread`
- `mcp__codex_apps__github_search`
- `mcp__codex_apps__github_search_branches`
- `mcp__codex_apps__github_search_commits`
- `mcp__codex_apps__github_search_installed_repositories_streaming`
- `mcp__codex_apps__github_search_installed_repositories_v2`
- `mcp__codex_apps__github_search_issues`
- `mcp__codex_apps__github_search_prs`
- `mcp__codex_apps__github_search_repositories`
- `mcp__codex_apps__github_unlock_issue_conversation`
- `mcp__codex_apps__github_unresolve_review_thread`
- `mcp__codex_apps__github_update_file`
- `mcp__codex_apps__github_update_issue`
- `mcp__codex_apps__github_update_issue_comment`
- `mcp__codex_apps__github_update_pull_request`
- `mcp__codex_apps__github_update_ref`
- `mcp__codex_apps__github_update_review_comment`
- `mcp__codex_apps__pets_adopt`
- `mcp__codex_apps__pets_create_pet`
- `mcp__codex_apps__pets_delete_pet`
- `mcp__codex_apps__pets_get_pet_download_link`
- `mcp__codex_apps__pets_list_pets`
- `mcp__codex_apps__pets_prepare_pet_upload`
- `mcp__codex_apps__pets_select_pet`
- `mcp__codex_apps__pets_share_pet`
- `mcp__codex_apps__pets_unshare_pet`
- `mcp__codex_apps__pets_update_pet`
- `mcp__codex_apps__pets_validate_pet_spritesheet`
- `mcp__codex_apps__plugin_management_get_app_permissions`
- `mcp__codex_apps__plugin_management_get_plugin_dependencies`
- `mcp__codex_apps__plugin_management_search_plugins`
- `mcp__codex_apps__plugin_management_suggest_plugins`
- `mcp__codex_apps__plugin_management_uninstall_app`
- `mcp__codex_apps__plugin_management_update_app_permissions`
- `mcp__codex_apps__safety_settings_get_family_info`
- `mcp__codex_apps__safety_settings_get_parental_controls`
- `mcp__codex_apps__safety_settings_get_trusted_contact`
- `mcp__codex_apps__safety_settings_prepare_parental_control_update`
- `mcp__codex_apps__safety_settings_update_parental_control`
- `mcp__codex_apps__search_service_web_run`

### context_mode (11)

- `mcp__context_mode__ctx_batch_execute`
- `mcp__context_mode__ctx_doctor`
- `mcp__context_mode__ctx_execute`
- `mcp__context_mode__ctx_execute_file`
- `mcp__context_mode__ctx_fetch_and_index`
- `mcp__context_mode__ctx_index`
- `mcp__context_mode__ctx_insight`
- `mcp__context_mode__ctx_purge`
- `mcp__context_mode__ctx_search`
- `mcp__context_mode__ctx_stats`
- `mcp__context_mode__ctx_upgrade`

### exa (2)

- `mcp__exa__web_fetch_exa`
- `mcp__exa__web_search_exa`

### github (45)

- `mcp__github__add_comment_to_pending_review`
- `mcp__github__add_issue_comment`
- `mcp__github__add_reply_to_pull_request_comment`
- `mcp__github__create_branch`
- `mcp__github__create_or_update_file`
- `mcp__github__create_pull_request`
- `mcp__github__create_repository`
- `mcp__github__delete_file`
- `mcp__github__fork_repository`
- `mcp__github__get_commit`
- `mcp__github__get_file_contents`
- `mcp__github__get_label`
- `mcp__github__get_latest_release`
- `mcp__github__get_me`
- `mcp__github__get_release_by_tag`
- `mcp__github__get_tag`
- `mcp__github__get_team_members`
- `mcp__github__get_teams`
- `mcp__github__issue_read`
- `mcp__github__issue_write`
- `mcp__github__list_branches`
- `mcp__github__list_commits`
- `mcp__github__list_issue_fields`
- `mcp__github__list_issue_types`
- `mcp__github__list_issues`
- `mcp__github__list_pull_requests`
- `mcp__github__list_releases`
- `mcp__github__list_repository_collaborators`
- `mcp__github__list_tags`
- `mcp__github__merge_pull_request`
- `mcp__github__pull_request_read`
- `mcp__github__pull_request_review_write`
- `mcp__github__push_files`
- `mcp__github__request_copilot_review`
- `mcp__github__run_secret_scanning`
- `mcp__github__search_code`
- `mcp__github__search_commits`
- `mcp__github__search_issues`
- `mcp__github__search_pull_requests`
- `mcp__github__search_repositories`
- `mcp__github__search_users`
- `mcp__github__sub_issue_write`
- `mcp__github__update_issue_comment`
- `mcp__github__update_pull_request`
- `mcp__github__update_pull_request_branch`

### node_repl (3)

- `mcp__node_repl__js`
- `mcp__node_repl__js_add_node_module_dir`
- `mcp__node_repl__js_reset`

### playwright (25)

- `mcp__playwright__browser_click`
- `mcp__playwright__browser_close`
- `mcp__playwright__browser_console_messages`
- `mcp__playwright__browser_drag`
- `mcp__playwright__browser_drop`
- `mcp__playwright__browser_emulate_media`
- `mcp__playwright__browser_evaluate`
- `mcp__playwright__browser_file_upload`
- `mcp__playwright__browser_fill_form`
- `mcp__playwright__browser_find`
- `mcp__playwright__browser_handle_dialog`
- `mcp__playwright__browser_hover`
- `mcp__playwright__browser_navigate`
- `mcp__playwright__browser_navigate_back`
- `mcp__playwright__browser_network_request`
- `mcp__playwright__browser_network_requests`
- `mcp__playwright__browser_press_key`
- `mcp__playwright__browser_resize`
- `mcp__playwright__browser_run_code_unsafe`
- `mcp__playwright__browser_select_option`
- `mcp__playwright__browser_snapshot`
- `mcp__playwright__browser_tabs`
- `mcp__playwright__browser_take_screenshot`
- `mcp__playwright__browser_type`
- `mcp__playwright__browser_wait_for`

