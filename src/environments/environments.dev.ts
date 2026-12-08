import { TokenStoragesService } from '../app/core/services/token-storage.service';
const tokenStorage = new TokenStoragesService();
export const environments = {
  api_url: 'http://localhost:8080/api/v1',
  //api_url: 'https://scoringmanagementsystemsapi-production.up.railway.app/api/v1',
  // api_url: "https://scoringmanagementsystemsapi-production.up.railway.app/api/v1",
  webSocket_url: 'http://localhost:8080/ws-stomp',
  token: tokenStorage.getToken(),
  // image_url: 'https://192.168.1',
  // image_url: 'https://res.cloudinary.com/dhbko4pck/image/upload/',
  image_url: 'https://res.cloudinary.com/dhbko4pck/image/upload/v1779687287',
  //  image_url: 'https://res.cloudinary.com/dhbko4pck/image/upload/v1779687287',

};
