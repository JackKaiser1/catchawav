import { 
    redBadge, 
    greyBadge, 
    recordButtonText, 
    stopButtonText, 
    startRecordingCMD,
    stopRecordingCMD,
    popupMessageRecipient
} from "./constants.js";
import { 
    encodePcm16Payload, 
    quantizeSample, 
    convertWebmToWav 
} from "./audio-converter.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record")!;
const downloadButton = document.querySelector<HTMLButtonElement>("#download")!;
// const clearButton = document.querySelector<HTMLButtonElement>("#clear")!;
const playButton = document.querySelector<HTMLButtonElement>("#play")!;

// let recorder: MediaRecorder;

function changeButtonText() {
    const buttonText = recordButton.textContent;

    if (buttonText === recordButtonText) {
        recordButton.textContent = stopButtonText;
    } else if (buttonText === stopButtonText) {
        recordButton.textContent = recordButtonText;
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

// function recordAudio() {
//     chrome.tabCapture.capture({audio: true}, (stream: LocalMediaStream) => {
//         if (!(stream instanceof MediaStream)) {
//             console.log("No stream found");
//             return
//         }

//         const output = new AudioContext();
//         const source = output.createMediaStreamSource(stream);
//         source.connect(output.destination);

//         recorder = new MediaRecorder(stream);

//         recorder.addEventListener("dataavailable", async (event: BlobEvent) => {
//             await browser.storage.local.set({audio: event.data });
//             const wav = await convertWebmToWav(new AudioContext(), event.data);
//             console.log(await convertWebmToWav(new AudioContext(), event.data));
//             const downloadURL = URL.createObjectURL(wav);
//             console.log(downloadURL);

//             if (downloadButton) {
//                 downloadButton.addEventListener("click", async () => {
//                     await chrome.downloads.download({
//                         url: downloadURL,
//                         saveAs: true,
//                     })
//                 });
//             }
//         });

//         recorder.start();
//     });
// }

// function stopRecording() {
//     recorder.stop();
// }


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

recordButton.addEventListener("click", async () => {

    if (recordButton.textContent === recordButtonText) {
        chrome.runtime.sendMessage({
            recipient: popupMessageRecipient,
            // command: buttonText,
            command: startRecordingCMD,
        });
    } else if (recordButton.textContent === stopButtonText) {
        chrome.runtime.sendMessage({
            recipient: popupMessageRecipient,
            // command: buttonText,
            command: stopRecordingCMD,
        });
        console.log("pop stop");
    }
    

    changeBadgeColor();
    // changeButtonText();
    // switch (recordButton.textContent) {
    //     case recordButtonText:
    //         recordAudio();
    //         break;
    //     case stopButtonText:
    //         stopRecording();
    //         break;
    // }
    
});

await initializePopup();

downloadButton.addEventListener("click", async () => {
    const {downloadURL} = await chrome.storage.session.get("downloadURL");

    console.log(downloadURL);
    if (typeof downloadURL !== "string") {
        return
    }

    await chrome.downloads.download({
        url: downloadURL,
        saveAs: true,
    });

    // chrome.offscreen.closeDocument();
});

// clearButton.addEventListener("click", () => {
//     chrome.offscreen.closeDocument();
// })

playButton.addEventListener("click", async () => {
    const {downloadURL} = await chrome.storage.session.get("downloadURL");

    const player = new Audio(downloadURL);
    player.play();
});