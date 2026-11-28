import { redBadge, greyBadge, recordButtonText, stopButtonText } from "./constants.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record");

function changeButtonText(button: HTMLButtonElement) {
    if (!button) {
        return
    }

    let buttonText = button.textContent;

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

    });
}

function stopRecording() {
    recorder.stop();
}

if (recordButton) {
    recordButton.addEventListener("click", () => {
        switch (recordButton.textContent) {
            case recordButtonText:
                recordAudio();
                break;
            case stopButtonText:
                stopRecording();
                break;
        }
        changeBadgeColor();
        changeButtonText(recordButton);
    });
}


