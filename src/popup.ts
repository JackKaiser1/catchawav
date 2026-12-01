import { redBadge, greyBadge, recordButtonText, stopButtonText } from "./constants.js";
import { decode, encodePcm16Payload, quantizeSample, convertWebmToWav } from "./audio-converter.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record");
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
            // const audio = await decode(event.data, new AudioContext);

            // const encodedPayload = encodePcm16Payload(audio);

            // console.log(`${encodedPayload.byteLength === audio.length * audio.numberOfChannels * 2}`);
            // const sample = audio.getChannelData(0)[0];

            // if (sample !== undefined) {                
            //     const quantizedAudio = quantizeSample(sample);    

            //     console.log(`Decoded: ${sample}`);
            //     console.log(`Quantized: ${quantizedAudio}`);
            // }
            
            

            await browser.storage.local.set({audio: event.data });
            console.log(await convertWebmToWav(new AudioContext(), event.data));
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


