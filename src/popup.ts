import { redBadge, greyBadge } from "./constants.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record");
const stopButton = document.querySelector<HTMLButtonElement>("#stop");

async function changeBadgeColor() {
    const currentColor = await chrome.action.getBadgeBackgroundColor({});
    const isGrey = currentColor.every((current, i) => current === greyBadge[i]);

    let nextColor = isGrey ? redBadge : greyBadge;

    chrome.action.setBadgeBackgroundColor({
        color: nextColor
    });
}

let recorder: MediaRecorder;

function recordAudio() {
    chrome.tabCapture.capture({audio: true}, (stream: LocalMediaStream) => {
        if (!(stream instanceof MediaStream)) {
            console.log("No stream found");
            return
        }

        recorder = new MediaRecorder(stream);

        recorder.addEventListener("dataavailable", async (event: BlobEvent) => {
            await browser.storage.local.set({audio: event.data })
            console.log(event.data)
        });

        recorder.start();

        changeBadgeColor();
    });
}

function stopRecording() {
    recorder.stop();
}

if (recordButton) {
    recordButton.addEventListener("click", recordAudio);
}

if (stopButton) {
    stopButton.addEventListener("click", stopRecording);
}

