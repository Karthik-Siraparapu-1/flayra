import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Image, ImageBackground, Alert } from 'react-native';
import { createAuthedSocket } from '../../services/socketService';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import Icon from 'react-native-vector-icons/Ionicons';
import CryptoJS from 'crypto-js';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MotiView, AnimatePresence } from 'moti';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import ParticleBackground from '../../components/ui/ParticleBackground';
import MentionInput from '../../components/ui/MentionInput';
import HapticService from '../../services/HapticService';
import SoundService from '../../services/SoundService';
import { CHAT_SECRET_KEY } from '../../config/constants';

export default function ChatRoomScreen({ route, navigation }) {
  const { matchId, otherUser } = route.params;
  const { user } = useAuthStore();
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  
  const flatListRef = useRef();
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await api.get(`/message/${matchId}`);
        const decryptedMessages = response.data.map(msg => {
          let decryptedText = msg.text;
          if (msg.text) {
            try {
              const bytes = CryptoJS.AES.decrypt(msg.text, CHAT_SECRET_KEY);
              decryptedText = bytes.toString(CryptoJS.enc.Utf8);
            } catch (e) {
              console.error("Decryption failed:", e);
              decryptedText = "Message unreadable (encryption error)";
            }
          }
          return { id: msg._id, ...msg, text: decryptedText };
        });
        setMessages(decryptedMessages);
        setLoading(false);
        scrollToBottom();
      } catch (err) {
        console.error("Error fetching messages:", err);
        setLoading(false);
      }
    };

    fetchMessages();

    let active = true;
    const initSocket = async () => {
      const socket = await createAuthedSocket();
      if (!active) {
        socket.disconnect();
        return;
      }
      socketRef.current = socket;
      socket.emit('join_room', matchId);

      socket.on('receive_message', (newMessage) => {
        let decryptedText = newMessage.text;
        if (newMessage.text) {
          try {
            const bytes = CryptoJS.AES.decrypt(newMessage.text, CHAT_SECRET_KEY);
            decryptedText = bytes.toString(CryptoJS.enc.Utf8);
          } catch {
            decryptedText = "Message unreadable";
          }
        }
        setMessages(prev => [...prev, { id: newMessage._id, ...newMessage, text: decryptedText }]);
        scrollToBottom();
        
        socket.emit('message_read', { matchId, userId: user.id || user._id });
      });

      socket.on('user_typing', (data) => {
         if (data.userId !== (user.id || user._id)) {
            setIsOtherUserTyping(data.typing);
            scrollToBottom();
         }
      });
    };

    initSocket();

    return () => {
      active = false;
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [matchId]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (flatListRef.current && messages.length > 0) {
        flatListRef.current.scrollToEnd({ animated: true });
      }
    }, 100);
  };

  const handleInputChange = (text) => {
    setInputText(text);
    
    if (socketRef.current) {
      socketRef.current.emit('typing_start', { matchId, userId: user.id || user._id });
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      
      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current.emit('typing_stop', { matchId, userId: user.id || user._id });
      }, 2000);
    }
  };

  const handleSendText = async () => {
    if (!inputText.trim()) return;
    HapticService.lightImpact();
    SoundService.playSend();
    const textToSend = inputText.trim();
    setInputText('');
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socketRef.current.emit('typing_stop', { matchId, userId: user.id || user._id });
    
    let encryptedText = null;
    if (textToSend) {
      encryptedText = CryptoJS.AES.encrypt(textToSend, CHAT_SECRET_KEY).toString();
    }
    
    if (socketRef.current) {
      const mentionMatches = textToSend.match(/@[a-zA-Z0-9._](?:[a-zA-Z0-9._@]{0,28}[a-zA-Z0-9._])?/g) || [];
      socketRef.current.emit('send_message', {
        matchId,
        senderId: user._id || user.id,
        text: encryptedText,
        mentions: [...new Set(mentionMatches)],
      });
    }
  };

  const renderMessage = ({ item, index }) => {
    const isMe = item.senderId === (user.uid || user.id || user._id);
    
    return (
      <MotiView
        from={{ opacity: 0, scale: 0.9, translateY: 10 }}
        animate={{ opacity: 1, scale: 1, translateY: 0 }}
        transition={{ delay: Math.min(index * 50, 500), ...ANIMATION.spring.bouncy }}
        style={[styles.messageWrapper, isMe ? styles.myWrapper : styles.theirWrapper]}
      >
        {isMe ? (
          <LinearGradient
            colors={[COLORS.primary, '#8A0F2B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.myBubble}
          >
            {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.chatImage} />}
            {item.text && <Text style={styles.myText}>{item.text}</Text>}
            <View style={styles.messageFooter}>
              <Text style={styles.myTime}>
                {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
              </Text>
              <Icon name="checkmark-done" size={12} color={COLORS.goldLight} style={{marginLeft: 4}} />
            </View>
          </LinearGradient>
        ) : (
          <View style={styles.theirBubble}>
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.chatImage} />}
            {item.text && <Text style={styles.theirText}>{item.text}</Text>}
            <Text style={styles.theirTime}>
              {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </Text>
          </View>
        )}
      </MotiView>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.center}><ActivityIndicator color={COLORS.gold} size="large" /></View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../assets/images/chat_lounge_bg.jpg')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(7,7,9,0.8)', 'rgba(7,7,9,0.92)', '#070709']}
          style={StyleSheet.absoluteFillObject}
        />
        <ParticleBackground count={10} color={COLORS.gold} />

        <KeyboardAvoidingView 
          style={styles.container} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <AnimatedGlassCard delay={100} style={styles.header} variant="royal">
             <TouchableOpacity onPress={() => { SoundService.playTap(); navigation.goBack(); }} style={styles.backBtn}>
                <Icon name="chevron-back" size={26} color={COLORS.gold} />
             </TouchableOpacity>
             <View style={styles.headerUser}>
                <View style={styles.headerAvatarContainer}>
                  {otherUser?.profilePhotos?.[0] ? (
                    <Image source={{ uri: otherUser.profilePhotos[0] }} style={styles.headerAvatar} />
                  ) : (
                    <View style={[styles.headerAvatar, { backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center' }]}>
                      <Icon name="person" size={20} color={COLORS.gold} />
                    </View>
                  )}
                  <View style={styles.onlineDot} />
                </View>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.headerName}>{otherUser?.firstName || 'User'}</Text>
                    {otherUser?.isVerified && (
                      <Icon name="shield-checkmark" size={14} color={COLORS.gold} style={{ marginLeft: 4 }} />
                    )}
                  </View>
                  <Text style={styles.headerStatus}>CONFIDENTIAL SALON</Text>
                </View>
             </View>
             <TouchableOpacity
               style={styles.safetyBtn}
               onPress={() => {
                 const targetId = otherUser?._id || otherUser?.id;
                 if (!targetId) return;
                 Alert.alert(
                   'Safety Options',
                   `Manage interaction with ${otherUser?.firstName || 'this user'}`,
                   [
                     { text: 'Cancel', style: 'cancel' },
                     {
                       text: 'Report User',
                       onPress: async () => {
                         try {
                           await api.post('/user/report', { reportedUserId: targetId, reason: 'Inappropriate chat behavior' });
                           Alert.alert('Reported', 'Thank you. Our team will review this report.');
                         } catch {
                           Alert.alert('Error', 'Could not submit report.');
                         }
                       }
                     },
                     {
                       text: 'Block & Remove Match',
                       style: 'destructive',
                       onPress: async () => {
                         try {
                           await api.post('/user/block', { blockedUserId: targetId });
                           navigation.goBack();
                         } catch {
                           Alert.alert('Error', 'Could not block user.');
                         }
                       }
                     }
                   ]
                 );
               }}
             >
               <Icon name="shield-outline" size={22} color={COLORS.gold} />
             </TouchableOpacity>
          </AnimatedGlassCard>

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={scrollToBottom}
            ListFooterComponent={() => (
               <AnimatePresence>
                 {isOtherUserTyping && (
                   <MotiView 
                     from={{ opacity: 0, scale: 0.8 }} 
                     animate={{ opacity: 1, scale: 1 }} 
                     exit={{ opacity: 0, scale: 0.8 }}
                     style={styles.typingIndicator}
                   >
                      <View style={styles.typingDot} />
                      <View style={[styles.typingDot, { opacity: 0.6 }]} />
                      <View style={[styles.typingDot, { opacity: 0.3 }]} />
                      <Text style={styles.typingText}>{otherUser?.firstName} is inscribing...</Text>
                   </MotiView>
                 )}
               </AnimatePresence>
            )}
          />
          
          <View style={styles.inputContainer}>
            <BlurView intensity={35} tint="dark" style={[StyleSheet.absoluteFill, { borderTopWidth: 1, borderTopColor: 'rgba(212,175,55,0.2)' }]} />
            <View style={styles.inputWrapper}>
              <TouchableOpacity style={styles.attachBtn} onPress={() => SoundService.playTap()}>
                <Icon name="sparkles" size={20} color={COLORS.gold} />
              </TouchableOpacity>
              <MentionInput
                style={styles.input}
                containerStyle={{ flex: 1 }}
                dropdownPosition="above"
                placeholder="Type a message or @mention someone..."
                placeholderTextColor={COLORS.textMuted}
                value={inputText}
                onChangeText={handleInputChange}
                multiline
                keyboardAppearance="dark"
              />
              <TouchableOpacity 
                style={[styles.sendButton, !inputText.trim() && { opacity: 0.4 }]} 
                onPress={handleSendText} 
                disabled={!inputText.trim()}
              >
                <LinearGradient
                  colors={[COLORS.goldLight, COLORS.gold, COLORS.goldDark]}
                  style={StyleSheet.absoluteFill}
                  borderRadius={21}
                />
                <Icon name="paper-plane" size={16} color="#070709" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: SPACING.md, 
    paddingTop: Platform.OS === 'ios' ? 54 : 44, 
    paddingBottom: SPACING.sm, 
    borderRadius: 0, 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(212, 175, 55, 0.2)', 
    zIndex: 10 
  },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerUser: { flexDirection: 'row', alignItems: 'center' },
  headerAvatarContainer: { position: 'relative', marginRight: SPACING.sm },
  headerAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: COLORS.gold },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.accentEmerald, borderWidth: 2, borderColor: '#070709' },
  headerName: { ...TYPOGRAPHY.h3, fontSize: 17, color: COLORS.white, fontWeight: '700' },
  headerStatus: { fontSize: 10, color: COLORS.gold, fontWeight: '800', letterSpacing: 1.2 },
  listContent: { padding: SPACING.md, paddingBottom: SPACING.xl },
  messageWrapper: { marginBottom: SPACING.sm, maxWidth: '82%' },
  myWrapper: { alignSelf: 'flex-end' },
  theirWrapper: { alignSelf: 'flex-start' },
  myBubble: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20, 
    borderBottomRightRadius: 4, 
    borderWidth: 1, 
    borderColor: 'rgba(212, 175, 55, 0.28)',
    ...SHADOWS.glowRose 
  },
  theirBubble: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20, 
    borderBottomLeftRadius: 4, 
    backgroundColor: 'rgba(20, 18, 26, 0.75)', 
    borderWidth: 1, 
    borderColor: 'rgba(212, 175, 55, 0.16)', 
    overflow: 'hidden' 
  },
  chatImage: { width: 220, height: 280, borderRadius: 12, marginBottom: SPACING.xs },
  myText: { ...TYPOGRAPHY.body, color: COLORS.white, fontWeight: '500', fontSize: 15 },
  theirText: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, fontWeight: '500', fontSize: 15 },
  messageFooter: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginTop: 4 },
  myTime: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  theirTime: { fontSize: 10, color: COLORS.textMuted, alignSelf: 'flex-start', marginTop: 4, fontWeight: '600' },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm, marginBottom: SPACING.md },
  typingDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.gold, marginRight: 3 },
  typingText: { fontSize: 12, color: COLORS.goldLight, fontWeight: '600', fontStyle: 'italic', marginLeft: 4 },
  inputContainer: { paddingHorizontal: SPACING.md, paddingBottom: Platform.OS === 'ios' ? 34 : SPACING.md, paddingTop: SPACING.sm, position: 'relative' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(20, 18, 26, 0.85)', borderRadius: 30, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.goldBorder },
  attachBtn: { padding: 8 },
  input: { flex: 1, ...TYPOGRAPHY.body, color: COLORS.white, paddingHorizontal: 10, maxHeight: 100, paddingTop: 10, paddingBottom: 10, fontSize: 15 },
  sendButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 4, overflow: 'hidden', ...SHADOWS.glowGold },
  safetyBtn: { marginLeft: 'auto', padding: 8 },
});
