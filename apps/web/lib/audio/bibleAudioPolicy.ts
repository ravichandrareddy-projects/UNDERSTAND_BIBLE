export interface AudioVoiceProfile {
  id: string;
  label: string;
  description: string;
  langPrefix: string;
  pitch: number;
  rateMultiplier: number;
}

export interface EditionAudioRights {
  editionId: string;
  canSynthesizeSpeech: boolean;
  recordedAudioStatus: 'OPEN_PARTNER_LINK' | 'UNVERIFIED' | 'VERIFIED';
  notice: string;
  recordedSourceLabel?: string;
}

export const VOICE_PROFILES: AudioVoiceProfile[] = [
  {
    id: 'warm-narrator',
    label: 'Warm Narrator',
    description: 'Calm contemplative pacing',
    langPrefix: 'en',
    pitch: 0.94,
    rateMultiplier: 0.95,
  },
  {
    id: 'clear-study',
    label: 'Clear Study Voice',
    description: 'Crisp studio articulation',
    langPrefix: 'en',
    pitch: 1.0,
    rateMultiplier: 1.0,
  },
  {
    id: 'storyteller',
    label: 'Expressive Reader',
    description: 'Narrative resonance for Gospels & Psalms',
    langPrefix: 'en',
    pitch: 1.06,
    rateMultiplier: 0.98,
  },
  {
    id: 'deep-classical',
    label: 'Classic Heritage Voice',
    description: 'Low steady liturgical cadence',
    langPrefix: 'en',
    pitch: 0.85,
    rateMultiplier: 0.92,
  },
  {
    id: 'arabic-clear',
    label: 'Arabic Classical Voice',
    description: 'Standard Arabic speech synthesis (SVD PD)',
    langPrefix: 'ar',
    pitch: 0.98,
    rateMultiplier: 0.96,
  },
];

/**
 * Mirrors data/rights/edition_rights.json strictly under G-LIC-1 default-deny rules.
 */
export function getEditionAudioRights(editionId: string): EditionAudioRights {
  const id = editionId.toLowerCase();
  if (
    id === 'eng-web' ||
    id === 'eng-bsb' ||
    id === 'eng-dra' ||
    id === 'ara-svd'
  ) {
    return {
      editionId,
      canSynthesizeSpeech: true,
      recordedAudioStatus:
        id === 'eng-bsb' ? 'OPEN_PARTNER_LINK' : 'UNVERIFIED',
      recordedSourceLabel:
        id === 'eng-bsb'
          ? 'Berean Bible Public Domain Audio (Berean.Bible) · Local neural synthesis active'
          : 'Public Domain text — Multi-voice neural reading enabled',
      notice:
        'Public domain text cleared for multi-voice speech synthesis & synchronized reading.',
    };
  }

  if (id === 'tel-irv') {
    return {
      editionId,
      canSynthesizeSpeech: false,
      recordedAudioStatus: 'OPEN_PARTNER_LINK',
      recordedSourceLabel:
        'Telugu IRV Audio (Davar Partners Intl & Bridge Connectivity Solutions · CC BY-SA 4.0) tracked for G-LIC-1 audio verification',
      notice:
        'Synthesized speech (TTS) on CC BY-SA Telugu IRV is currently held pending LR-4 ShareAlike audio workflow clearance. Switch to English PD or verify Davar audio bundle.',
    };
  }

  if (id === 'hin-irv') {
    return {
      editionId,
      canSynthesizeSpeech: false,
      recordedAudioStatus: 'UNVERIFIED',
      notice:
        'Synthesized speech (TTS) on CC BY-SA Hindi IRV is held pending LR-4 ShareAlike audio workflow clearance.',
    };
  }

  return {
    editionId,
    canSynthesizeSpeech: false,
    recordedAudioStatus: 'UNVERIFIED',
    notice: 'Audio synthesis disabled by default-deny licence policy.',
  };
}
