async function readBytes(blob: Blob): Promise<ArrayBuffer> {
    return blob.arrayBuffer();
}

async function decodeRecording(
    context: AudioContext,
    recordingBytes: ArrayBuffer
): Promise<AudioBuffer> {
    return context.decodeAudioData(recordingBytes);
}

export async function decode(
    blob: Blob,
    context: AudioContext,
) {
    const recordingBytes = await readBytes(blob);
    const decodedRecording = await decodeRecording(context, recordingBytes);

    return decodedRecording;

    // console.log(`Decoded Duration: ${decodedRecording.duration}`);
    // console.log(`Decoded Number of Channels: ${decodedRecording.numberOfChannels}`);
    // console.log(`Do sample rates match?: ${context.sampleRate === decodedRecording.sampleRate}`);
    // console.log(`Does channel 1 length match buffer length?: ${
    //     decodedRecording.length === decodedRecording.getChannelData(0).length}`)

}

// const threeBytes = new Blob([new Uint8Array([0, 128, 255])]);

// decode(threeBytes, new AudioContext());

export function quantizeSample(sample: number): number {
    const posScalePCM = 32767;
    const negScalePCM = 32768;

    if (sample >= 0) {
        if (sample > 1) {
            sample = 1;
        }

        return Math.round(sample * posScalePCM);
    } else {
        if (sample < -1) {
            sample = -1;
        }

        return Math.round(sample * negScalePCM);
    } 
}

// const bytes = new Uint8Array([99, 99, 99, 99]);
// const view = new DataView(bytes.buffer);

function writePcm16(view: DataView, byteOffset: number, pcmSample: number): void {
    view.setInt16(byteOffset, pcmSample, true);
}
// writePcm16(view, 1, quantizeSample(0.5));

// console.log(view.buffer);

function interleaveChannels(channels: Float32Array[]): Float32Array {
    if (channels[0] === undefined && channels[1] === undefined) {
        throw new Error("No channels found");

    } else if (channels.length === 1 && channels[0] !== undefined) {
        return channels[0].slice();

    } else if (channels[0] !== undefined && channels[1] !== undefined) {
        const channelLength = channels[0].length;

        let result = new Float32Array(channelLength * 2);
    
        let left = 0;
        let right = 1;

        for (let i = 0; i < channels[0].length; i++) {
            const sampleLeft = channels[0][i];
            const sampleRight = channels[1][i];

            if (sampleLeft === undefined || sampleRight === undefined) {
                throw new Error("Samples are undefined");
            }

            result[left] = sampleLeft;
            result[right] = sampleRight;

            left += 2;
            right += 2;
        }

        return result;
    } else {
        
        throw new Error();
    }
}

const arr1 = new Float32Array([0.25]);
const arr2 = new Float32Array([-0.5]);

console.log(interleaveChannels([arr1, arr2]));