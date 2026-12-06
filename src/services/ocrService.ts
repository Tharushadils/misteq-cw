import { File } from 'expo-file-system';

export interface OCRResult {
  isBlurry: boolean;
  blurReason?: string;
  questionText: string;
  options: string[];
  hasDiagram: boolean;
}

const OCR_API_KEY = process.env.EXPO_PUBLIC_OCR_SPACE_KEY || 'helloworld';

function parseMCQText(rawText: string): { questionText: string; options: string[] } {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const optionRegex = /^\(?([A-Fa-f])[\)\.\:\-]\s*(.+)$/;
  const questionLines: string[] = [];
  const options: string[] = [];
  let startedOptions = false;

  for (const line of lines) {
    const match = line.match(optionRegex);
    if (match) {
      startedOptions = true;
      options.push(match[2].trim());
    } else if (!startedOptions) {
      questionLines.push(line);
    } else if (options.length > 0) {
      options[options.length - 1] += ` ${line}`;
    }
  }

  return {
    questionText: questionLines.join(' ').trim() || rawText.trim(),
    options,
  };
}

export const ocrService = {
  async scanQuestionImage(imageUri: string): Promise<OCRResult> {
    const base64 = await new File(imageUri).base64();

    const formData = new FormData();
    formData.append('apikey', OCR_API_KEY);
    formData.append('base64Image', `data:image/jpeg;base64,${base64}`);
    formData.append('OCREngine', '2');
    formData.append('scale', 'true');

    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`OCR server error (HTTP ${response.status}). Check your internet connection.`);
    }

    const data = await response.json();

    if (data.IsErroredOnProcessing) {
      const msg = Array.isArray(data.ErrorMessage)
        ? data.ErrorMessage[0]
        : data.ErrorMessage || 'OCR processing failed.';
      throw new Error(msg);
    }

    const parsedText: string = data?.ParsedResults?.[0]?.ParsedText || '';
    const cleaned = parsedText.trim();

    if (cleaned.length < 10) {
      return {
        isBlurry: true,
        blurReason:
          'Could not read enough clear text from this image. Hold the camera steady in good lighting and try again.',
        questionText: '',
        options: [],
        hasDiagram: false,
      };
    }

    const { questionText, options } = parseMCQText(cleaned);

    return {
      isBlurry: false,
      questionText,
      options,
      hasDiagram: false,
    };
  },
};