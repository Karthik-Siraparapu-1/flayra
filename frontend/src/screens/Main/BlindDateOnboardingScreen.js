import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../../config/api';

const QUESTIONS = [
    { key: 'thoughts', label: 'What are your thoughts on deep conversations?', type: 'text' },
    { key: 'styles', label: 'Describe your personal style.', type: 'text' },
    { key: 'thinking', label: 'How would you describe your way of thinking?', type: 'text' },
    { key: 'behaviour', label: 'How do you usually behave in social settings?', type: 'text' },
    { key: 'ideas', label: 'What kind of ideas fascinate you?', type: 'text' },
    { key: 'fantasies', label: 'Any specific fantasies or dreams? 😉', type: 'text' },
    { key: 'otherFavourites', label: 'Any other favourites you want to share?', type: 'text' },
];

const MULTI_SELECT_FIELDS = [
    { key: 'interests', label: 'Interests', options: ['Tech', 'Art', 'Music', 'Sports', 'Travel', 'Reading', 'Coding', 'Gaming'] },
    { key: 'likes', label: 'Likes', options: ['Night walks', 'Coffee', 'Wine', 'Movies', 'Dancing', 'Nature'] },
    { key: 'dislikes', label: 'Dislikes', options: ['Small talk', 'Crowded places', 'Dishonesty', 'Late replies'] },
    { key: 'favouriteLocations', label: 'Favourite Locations', options: ['Beach', 'Mountains', 'City', 'Quiet Cafes', 'Parks'] },
    { key: 'favouriteFood', label: 'Favourite Food', options: ['Pizza', 'Sushi', 'Burgers', 'Indian', 'Italian', 'Healthy'] },
    { key: 'cultures', label: 'Cultures', options: ['Western', 'Eastern', 'Modern', 'Traditional', 'Pop Culture'] },
];

const BlindDateOnboardingScreen = ({ navigation }) => {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState({});
    const [scope, setScope] = useState('Local');
    const [availability, setAvailability] = useState([]);
    const [preferredLocationTypes, setPreferredLocationTypes] = useState([]);
    const [tempStart, setTempStart] = useState(new Date());
    const [tempEnd, setTempEnd] = useState(new Date(Date.now() + 3600000));
    const [showPicker, setShowPicker] = useState(null);

    const handleTextChange = (key, val) => {
        setAnswers(prev => ({ ...prev, [key]: val }));
    };

    const toggleOption = (key, option, state, setState) => {
        const current = state[key] || [];
        if (current.includes(option)) {
            setState({ ...state, [key]: current.filter(o => o !== option) });
        } else {
            setState({ ...state, [key]: [...current, option] });
        }
    };

    const addAvailability = () => {
        if (tempEnd <= tempStart) {
            Alert.alert('Invalid Time', 'End time must be after start time.');
            return;
        }
        setAvailability(prev => [...prev, { start: tempStart, end: tempEnd }]);
        Alert.alert('Slot Added', 'Your availability has been added.');
    };

    const submit = async () => {
        try {
            await api.post('/blind-date/enroll', {
                scope,
                answers,
                availability,
                preferredLocationTypes: preferredLocationTypes.length > 0 ? preferredLocationTypes : ['Cafe']
            });
            Alert.alert('Success', 'You are now enrolled in Blind Date!');
            navigation.navigate('Discover');
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to enroll.');
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1: // Detailed Questions
                return (
                    <ScrollView style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>Let&apos;s get to know you</Text>
                        {QUESTIONS.map(q => (
                            <View key={q.key} style={styles.inputGroup}>
                                <Text style={styles.label}>{q.label}</Text>
                                <TextInput
                                    style={styles.textInput}
                                    multiline
                                    placeholder="Type here..."
                                    placeholderTextColor="#999"
                                    onChangeText={(val) => handleTextChange(q.key, val)}
                                    value={answers[q.key]}
                                />
                            </View>
                        ))}
                        <TouchableOpacity style={styles.nextButton} onPress={() => setStep(2)}>
                            <Text style={styles.nextButtonText}>Next: Interests & Preferences</Text>
                        </TouchableOpacity>
                    </ScrollView>
                );
            case 2: // Multi-selects
                return (
                    <ScrollView style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>What do you like?</Text>
                        {MULTI_SELECT_FIELDS.map(field => (
                            <View key={field.key} style={styles.inputGroup}>
                                <Text style={styles.label}>{field.label}</Text>
                                <View style={styles.optionsContainer}>
                                    {field.options.map(opt => (
                                        <TouchableOpacity
                                            key={opt}
                                            style={[styles.option, (answers[field.key] || []).includes(opt) && styles.optionSelected]}
                                            onPress={() => toggleOption(field.key, opt, answers, setAnswers)}
                                        >
                                            <Text style={[styles.optionText, (answers[field.key] || []).includes(opt) && styles.optionTextSelected]}>{opt}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ))}
                        <TouchableOpacity style={styles.nextButton} onPress={() => setStep(3)}>
                            <Text style={styles.nextButtonText}>Next: Scope & Scheduling</Text>
                        </TouchableOpacity>
                    </ScrollView>
                );
            case 3: // Scope & Scheduling
                return (
                    <ScrollView style={styles.stepContainer}>
                        <Text style={styles.stepTitle}>Where and When?</Text>
                        
                        <Text style={styles.label}>Match Scope</Text>
                        <View style={styles.optionsContainer}>
                            {['Local', 'National', 'Worldwide'].map(s => (
                                <TouchableOpacity
                                    key={s}
                                    style={[styles.option, scope === s && styles.optionSelected]}
                                    onPress={() => setScope(s)}
                                >
                                    <Text style={[styles.optionText, scope === s && styles.optionTextSelected]}>{s}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Preferred Meeting Places</Text>
                        <View style={styles.optionsContainer}>
                            {['Cafe', 'Mall', 'Park', 'Restaurant', 'Library', 'Campus Spot'].map(p => (
                                <TouchableOpacity
                                    key={p}
                                    style={[styles.option, preferredLocationTypes.includes(p) && styles.optionSelected]}
                                    onPress={() => {
                                        if (preferredLocationTypes.includes(p)) {
                                            setPreferredLocationTypes(preferredLocationTypes.filter(t => t !== p));
                                        } else {
                                            setPreferredLocationTypes([...preferredLocationTypes, p]);
                                        }
                                    }}
                                >
                                    <Text style={[styles.optionText, preferredLocationTypes.includes(p) && styles.optionTextSelected]}>{p}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Your Availability (Add slots for next 2 weeks)</Text>
                        <View style={styles.timePickerContainer}>
                            <TouchableOpacity style={styles.timeButton} onPress={() => setShowPicker('start')}>
                                <Text style={styles.timeButtonText}>Start: {tempStart.toLocaleString()}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.timeButton} onPress={() => setShowPicker('end')}>
                                <Text style={styles.timeButtonText}>End: {tempEnd.toLocaleString()}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.addButton} onPress={addAvailability}>
                                <Text style={styles.addButtonText}>Add Slot</Text>
                            </TouchableOpacity>
                        </View>

                        {availability.length > 0 && (
                            <View style={styles.slotsList}>
                                {availability.map((slot, i) => (
                                    <Text key={i} style={styles.slotText}>• {slot.start.toLocaleString()} to {slot.end.toLocaleTimeString()}</Text>
                                ))}
                            </View>
                        )}

                        <TouchableOpacity style={styles.submitButton} onPress={submit}>
                            <Text style={styles.submitButtonText}>Enroll in Blind Date</Text>
                        </TouchableOpacity>
                    </ScrollView>
                );
            default:
                return null;
        }
    };

    return (
        <LinearGradient colors={['#1a0b2e', '#4a148c']} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Blind Date Onboarding</Text>
                <View style={{ width: 28 }} />
            </View>
            {renderStep()}
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20
    },
    headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
    stepContainer: { flex: 1, paddingHorizontal: 20 },
    stepTitle: { color: '#ff2d55', fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    inputGroup: { marginBottom: 25 },
    label: { color: '#eee', fontSize: 16, marginBottom: 10, fontWeight: '600' },
    textInput: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
        padding: 15,
        color: 'white',
        minHeight: 80,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)'
    },
    optionsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    option: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)'
    },
    optionSelected: {
        backgroundColor: '#ff2d55',
        borderColor: '#ff2d55'
    },
    optionText: { color: '#ccc' },
    optionTextSelected: { color: 'white', fontWeight: 'bold' },
    nextButton: {
        backgroundColor: '#ff2d55',
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40
    },
    nextButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    timePickerContainer: { gap: 10, marginBottom: 20 },
    timeButton: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center'
    },
    timeButtonText: { color: 'white' },
    addButton: {
        backgroundColor: '#4a148c',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ff2d55'
    },
    addButtonText: { color: 'white', fontWeight: 'bold' },
    slotsList: { backgroundColor: 'rgba(0,0,0,0.3)', padding: 15, borderRadius: 12, marginBottom: 20 },
    slotText: { color: '#ccc', fontSize: 14, marginBottom: 5 },
    submitButton: {
        backgroundColor: '#ff2d55',
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 60,
        shadowColor: '#ff2d55',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10
    },
    submitButtonText: { color: 'white', fontSize: 20, fontWeight: 'bold' }
});

export default BlindDateOnboardingScreen;
