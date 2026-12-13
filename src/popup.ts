import { 
    redBadge, 
    greyBadge, 
    recordButtonText, 
    stopButtonText, 
    startRecordingCMD,
    stopRecordingCMD 
} from "./constants.js";
import { 
    encodePcm16Payload, 
    quantizeSample, 
    convertWebmToWav 
} from "./audio-converter.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record")!;
const downloadButton = document.querySelector<HTMLButtonElement>("#download")!;

let recorder: MediaRecorder;

function changeButtonText(button: HTMLButtonElement) {
    const buttonText = button.textContent;

    if (buttonText === recordButtonText) {
        button.textContent = stopButtonText;
    } else if (buttonText === stopButtonText) {
        button.textContent = recordButtonText;
    } 
}

async function changeBadgeColor() {
    const currentColor = await chrome.action.getBadgeBackgroundColor({});
    const isGrey = currentColor.every((current, i) => current === greyBadge[i]);

    let nextColor = isGrey ? redBadge : greyBadge;

    chrome.action.setBadgeBackgroundColor({
        color: nextColor
    });
}

function recordAudio() {
    chrome.tabCapture.capture({audio: true}, (stream: LocalMediaStream) => {
        if (!(stream instanceof MediaStream)) {
            console.log("No stream found");
            return
        }

        const output = new AudioContext();
        const source = output.createMediaStreamSource(stream);
        source.connect(output.destination);

        recorder = new MediaRecorder(stream);

        recorder.addEventListener("dataavailable", async (event: BlobEvent) => {
            await browser.storage.local.set({audio: event.data });
            const wav = await convertWebmToWav(new AudioContext(), event.data);
            console.log(await convertWebmToWav(new AudioContext(), event.data));
            const downloadURL = URL.createObjectURL(wav);
            console.log(downloadURL);

            if (downloadButton) {
                downloadButton.addEventListener("click", async () => {
                    await chrome.downloads.download({
                        url: downloadURL,
                        saveAs: true,
                    })
                });
            }
        });

        recorder.start();
    });
}

function stopRecording() {
    recorder.stop();
}

function drawButton(isrecording: boolean) {
    recordButton.textContent = isrecording 
    ? stopButtonText 
    : recordButtonText;
}

chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "session" && changes.isRecording) {
        drawButton(changes.isRecording.newValue);
    }
});

async function initializePopup() {
    const { isRecording } = await chrome.storage.session.get("isRecording");
    drawButton(isRecording);
}

await initializePopup();

recordButton.addEventListener("click", () => {
    chrome.runtime.sendMessage({
        recipient: "background",
        command: recordButton.textContent === recordButtonText ? startRecordingCMD : stopRecordingCMD
    });

    changeBadgeColor();
    changeButtonText(recordButton);
    // switch (recordButton.textContent) {
    //     case recordButtonText:
    //         recordAudio();
    //         break;
    //     case stopButtonText:
    //         stopRecording();
    //         break;
    // }
    
});


if (downloadButton) {

}
