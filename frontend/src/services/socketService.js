import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config/constants';

export async function createAuthedSocket() {
  const token = await AsyncStorage.getItem('token');
  return io(BASE_URL, {
    auth: token ? { token } : {},
    autoConnect: true,
  });
}

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Set();
  }

  async connect() {
    const token = await AsyncStorage.getItem('token');
    if (!token) return null;

    if (this.socket) {
      this.socket.auth = { token };
      if (!this.socket.connected) {
        this.socket.connect();
      }
      return this.socket;
    }

    this.socket = io(BASE_URL, { auth: { token } });
    this.listeners.forEach((cb) => cb(this.socket));
    return this.socket;
  }

  onReady(callback) {
    this.listeners.add(callback);
    if (this.socket) callback(this.socket);
    return () => this.listeners.delete(callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new SocketService();
