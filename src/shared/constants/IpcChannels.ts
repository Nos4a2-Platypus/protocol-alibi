export const IpcChannels = {
    GET_OS_USERNAME: 'alibi:get-os-username',
    GET_WORKSPACE_PATH: 'alibi:get-workspace-path',
    LIST_WORKSPACE_FILES: 'alibi:list-workspace-files',
    WRITE_WORKSPACE_FILE: 'alibi:write-workspace-file',
    DELETE_WORKSPACE_FILE: 'alibi:delete-workspace-file',
    OPEN_WORKSPACE_FOLDER: 'alibi:open-workspace-folder',
    SET_WINDOW_TITLE: 'alibi:set-window-title',
    SHAKE_WINDOW: 'alibi:shake-window',
    SHOW_SYSTEM_ALERT: 'alibi:show-system-alert',
    SET_CLOSE_GUARD: 'alibi:set-close-guard',
    SET_CORRUPTED_ICON: 'alibi:set-corrupted-icon',
    FLASH_WINDOW: 'alibi:flash-window',
    CLOSE_INTERCEPTED: 'alibi:close-intercepted',
    MINIMIZE_INTERCEPTED: 'alibi:minimize-intercepted',
    SHOW_NATIVE_TOAST: 'alibi:show-native-toast',
    WORKSPACE_CHANGED: 'alibi:workspace-changed'
} as const;
