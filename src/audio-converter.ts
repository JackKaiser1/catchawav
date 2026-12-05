export function quantizeSample(amplitude: number): number {
    const posScalePCM = 32767;
    const negScalePCM = 32768;
    let scale = 0;

    if (amplitude >= 0 && amplitude > 1) {
        amplitude = 1;

    }
    if (amplitude >= 0) {
        scale = posScalePCM;

    }
    if (amplitude < 0 && amplitude < -1) {
        amplitude = -1;

    } 
    if (amplitude < 0) {
        scale = negScalePCM;

    }

    return Math.round(amplitude * scale);
}


function interleaveChannels(channels: Float32Array[]): Float32Array {
    const channelLength = channels[0].length;
    if (channelLength === 1) {
        return channels[0].slice();
    } 

    let result = new Float32Array(channelLength * 2);
    let left = 0;
    let right = 1;

    for (let i = 0; i < channelLength; i++) {
        const sampleLeft = channels[0][i];
        const sampleRight = channels[1][i];

        result[left] = sampleLeft;
        result[right] = sampleRight;

        left += 2;
        right += 2;
    }

    return result;
}


export function encodePcm16Payload(audio: AudioBuffer): ArrayBuffer {
    let channelData: Float32Array[];
    if (audio.numberOfChannels === 2) {
        channelData = [audio.getChannelData(0), audio.getChannelData(1)] ;
    } else {
        channelData = [audio.getChannelData(0)];
    }

    const channelsPlaybackOrder = interleaveChannels(channelData);
    const payload = new ArrayBuffer(audio.length * audio.numberOfChannels * 2);
    const view = new DataView(payload);

    let i = 0;
    for (let sample of channelsPlaybackOrder) {
        sample = quantizeSample(sample);

        view.setInt16(i, sample, true);

        i += 2;
    }       

    return view.buffer;
}

function assembleWav(audio: AudioBuffer): Blob {
    const payload = encodePcm16Payload(audio);

    const header = new ArrayBuffer(44);
    const view = new DataView(header);

    const riffIdentifier = ["R", "I", "F", "F"]; 
    let offset = 0;
    for (const char of riffIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    const payloadSize = payload.byteLength;
    const headerRemainingBytes = 36;

    const riffSize = headerRemainingBytes + payloadSize;
    view.setUint32(4, riffSize, true);

    const waveIdentifier = ["W", "A", "V", "E"];
    offset = 8;
    for (const char of waveIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    const formatIdentifier = ["f", "m", "t", " "];
    offset = 12;
    for (const char of formatIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    const chunkSize = 16;
    const audioFormat = 1;
    const channelCount = audio.numberOfChannels;
    const blockAlignment = channelCount * 2;
    const bitsPerSample = 16;
    const sampleRate = audio.sampleRate;
    const byteRate = sampleRate * blockAlignment;

    view.setUint32(16, chunkSize, true);
    view.setUint16(20, audioFormat, true);
    view.setUint16(22, channelCount, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlignment, true);
    view.setUint16(34, bitsPerSample, true);

    const dataIdentifier = ["d", "a", "t", "a"];
    offset = 36;
    for (const char of dataIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    view.setUint32(40, payloadSize, true);

    return new Blob([view.buffer, payload], {"type": "audio/wav"});
}


export async function convertWebmToWav(context: AudioContext, recording: Blob): Promise<Blob> {
    const bytes = await recording.arrayBuffer();
    const decodedAudio = await context.decodeAudioData(bytes);
    const wavBlob = assembleWav(decodedAudio);
    return wavBlob;
}