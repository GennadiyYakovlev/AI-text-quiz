import axios from 'axios';
import https from 'https';
import { randomUUID } from 'crypto';

interface GigaChatResponse {
  choices: Array<{
    message: {
      content: string;
      data_for_context?: Array<{
        content: string;
        content_type: string;
      }>;
    };
  }>;
}

interface GigaChatTokenResponse {
  access_token: string;
  expires_at: number;
}

class GigaChatAPI {
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;
  private credentials: string;
  private scope: string;
  private httpsAgent: https.Agent;

  constructor() {
    this.credentials = process.env.GIGACHAT_CREDENTIALS || '';
    this.scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';
    this.httpsAgent = new https.Agent({ 
      rejectUnauthorized: false 
    });
  }

  async getAccessToken(): Promise<string> {
    // Check if token is still valid (with 5 minute buffer)
    if (this.accessToken && Date.now() < this.tokenExpiresAt - 300000) {
      return this.accessToken;
    }

    console.log('Getting GigaChat access token...');
    console.log('Scope:', this.scope);

    try {
      const response = await axios.post<GigaChatTokenResponse>(
        'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
        'scope=' + encodeURIComponent(this.scope),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
            RqUID: randomUUID(),
            Authorization: `Basic ${this.credentials}`
          },
          httpsAgent: this.httpsAgent,
          timeout: 10000
        }
      );

      console.log('GigaChat token received successfully');
      this.accessToken = response.data.access_token;
      this.tokenExpiresAt = response.data.expires_at;
      
      return this.accessToken;
    } catch (error: any) {
      console.error('GigaChat auth error details:');
      console.error('Status:', error?.response?.status);
      console.error('Data:', error?.response?.data);
      console.error('Headers used:', {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${this.credentials.substring(0, 20)}...`
      });
      throw new Error('Failed to authenticate with GigaChat API');
    }
  }

  async generateImage(prompt: string): Promise<string> {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.post<GigaChatResponse>(
        'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
        {
          model: 'GigaChat-Plus',
          messages: [
            {
              role: 'user',
              content: `Нарисуй изображение: ${prompt}`
            }
          ],
          function_call: "auto",
          stream: false,
          update_interval: 0
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
          },
          httpsAgent: this.httpsAgent
        }
      );

      const choice = response.data.choices[0];
      
      console.log('GigaChat response content:', choice.message.content);
      
      // Check if image is in the text response as file ID
      const messageContent = choice.message.content;
      if (messageContent && messageContent.includes('<img src=')) {
        console.log('Found image file ID in message content');
        const fileIdMatch = messageContent.match(/src="([^"]+)"/);
        if (fileIdMatch) {
          const fileId = fileIdMatch[1];
          console.log('Extracting file ID:', fileId);
          
          // Download the image using the file ID
          const imageData = await this.downloadImageFile(fileId);
          return `data:image/jpeg;base64,${imageData}`;
        }
      }
      
      // Check if response contains image data in data_for_context
      if (choice.message.data_for_context && Array.isArray(choice.message.data_for_context)) {
        const imageData = choice.message.data_for_context.find(
          item => item.content_type && (
            item.content_type.includes('image/jpeg') || 
            item.content_type.includes('image/png') ||
            item.content_type.includes('image')
          )
        );
        
        if (imageData && imageData.content) {
          console.log('Found image data, content_type:', imageData.content_type);
          // Return base64 data URL
          return `data:${imageData.content_type};base64,${imageData.content}`;
        }
      }

      console.log('No image found in GigaChat response');
      throw new Error('No image generated in response');
    } catch (error: any) {
      if (error?.response?.status === 429) {
        console.log('GigaChat rate limit hit, waiting 5 seconds...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Try once more after waiting
        try {
          const token = await this.getAccessToken();
          
          const retryResponse = await axios.post<GigaChatResponse>(
            'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
            {
              model: 'GigaChat-Plus',
              messages: [
                {
                  role: 'user',
                  content: `Нарисуй изображение: ${prompt}`
                }
              ],
              function_call: "auto",
              stream: false,
              update_interval: 0
            },
            {
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
              },
              httpsAgent: this.httpsAgent
            }
          );

          const retryChoice = retryResponse.data.choices[0];
          const retryContent = retryChoice.message.content;
          
          if (retryContent && retryContent.includes('<img src=')) {
            const fileIdMatch = retryContent.match(/src="([^"]+)"/);
            if (fileIdMatch) {
              const fileId = fileIdMatch[1];
              console.log('Retry successful, extracting file ID:', fileId);
              const imageData = await this.downloadImageFile(fileId);
              return `data:image/jpeg;base64,${imageData}`;
            }
          }
          
          throw new Error('Retry failed - no image in response');
        } catch (retryError: any) {
          console.error('GigaChat retry also failed:', retryError?.response?.data || retryError.message);
          throw new Error('GigaChat rate limited and retry failed');
        }
      }
      
      console.error('Error generating image with GigaChat:', error?.response?.data || error.message);
      throw new Error('Failed to generate image with GigaChat');
    }
  }

  async downloadImageFile(fileId: string): Promise<string> {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.get(
        `https://gigachat.devices.sberbank.ru/api/v1/files/${fileId}/content`,
        {
          headers: {
            Accept: 'application/jpg',
            Authorization: `Bearer ${token}`
          },
          responseType: 'arraybuffer',
          httpsAgent: this.httpsAgent
        }
      );

      // Convert arraybuffer to base64
      const base64 = Buffer.from(response.data).toString('base64');
      console.log('Downloaded image file, size:', base64.length);
      return base64;
    } catch (error: any) {
      console.error('Error downloading GigaChat image file:', error?.response?.data || error.message);
      throw new Error('Failed to download image from GigaChat');
    }
  }

  async generateExplanation(originalProverb: string, distortedProverb: string, userAnswer: string): Promise<string> {
    try {
      const token = await this.getAccessToken();
      
      const prompt = `Объясни игроку результат его ответа в викторине пословиц:
      
Оригинальная пословица: "${originalProverb}"
Искаженная пословица: "${distortedProverb}" 
Ответ игрока: "${userAnswer}"

Дай краткое, дружелюбное объяснение на русском языке (2-3 предложения).`;

      const response = await axios.post<GigaChatResponse>(
        'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
        {
          model: 'GigaChat',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          stream: false
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
          },
          httpsAgent: this.httpsAgent
        }
      );

      return response.data.choices[0].message.content;
    } catch (error: any) {
      console.error('Error generating explanation with GigaChat:', error?.response?.data || error.message);
      return 'Спасибо за участие! Попробуйте еще раз.';
    }
  }
}

export const gigaChatAPI = new GigaChatAPI();

export async function generateDistortedProverbImageGiga(distortedProverb: string): Promise<string> {
  const prompt = `Создай художественную иллюстрацию для поговорки: "${distortedProverb}"

Стиль: концептуальная иллюстрация, красочная, понятная, без текста на изображении.
Покажи сцену, которая визуально передает смысл этой поговорки.`;
  
  return await gigaChatAPI.generateImage(prompt);
}

export async function generateAnswerExplanationGiga(
  originalProverb: string, 
  distortedProverb: string, 
  userAnswer: string
): Promise<string> {
  return await gigaChatAPI.generateExplanation(originalProverb, distortedProverb, userAnswer);
}