export const redBadge: browser.extensionTypes.ColorArray = [167, 57, 57, 255];
export const greyBadge: browser.extensionTypes.ColorArray = [100, 100, 100, 255];
export const recordButtonText = "Record";
export const stopButtonText = "Recording"
export const playButtonText = "Play";
export const pauseButtonText = "Pause"

export type RecordMessage = {
    recipient: "background" | "offscreen",
    command: "start_recording" | "stop_recording" | "download" | "stop_playing",
    data?: string
}

export type Results = {
    trueResult: string,
    falseResult: string
}

export const startRecordingCMD = "start_recording";
export const stopRecordingCMD = "stop_recording";
export const downloadCMD = "download";
export const popupMessageRecipient = "background";
export const backgroundMessageRecipient = "offscreen";
export const offscreenMessageRecipient = "background";

export const recordButtonResult = {
    trueResult: stopButtonText,
    falseResult: recordButtonText
}

export const playButtonResult = {
    trueResult: pauseButtonText,
    falseResult: playButtonText
}

export interface ChromeMediaTrackConstraints extends MediaTrackConstraints {
    mandatory: {
        chromeMediaSource: "tab";
        chromeMediaSourceId: string;
    };
}