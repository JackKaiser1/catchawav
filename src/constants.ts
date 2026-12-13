export const redBadge: browser.extensionTypes.ColorArray = [255, 0, 0, 255];
export const greyBadge: browser.extensionTypes.ColorArray = [100, 100, 100, 255];
export const recordButtonText = "Record";
export const stopButtonText = "Stop"
export type RecordMessage = {
    recipient: string,
    command: string
}
export const startRecordingCMD = "start_recording";
export const stopRecordingCMD = "stop_recording";