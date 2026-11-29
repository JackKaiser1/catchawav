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
            sample = -1
        }

        return Math.round(sample * negScalePCM);
    } 
}

console.log(quantizeSample(3.0517578221773586e-35));