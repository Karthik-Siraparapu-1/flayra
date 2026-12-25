/**
 * Advanced Recommendation System (Elite DSA)
 * Provides Jaccard Similarity, Vector-based Cosine Similarity, and KNN Ranking.
 */

/**
 * Jaccard Similarity Coefficient
 * Intersection / Union of two arrays.
 * Perfect for Interests and Hobbies.
 */
const jaccardSimilarity = (arr1 = [], arr2 = []) => {
    if (arr1.length === 0 || arr2.length === 0) return 0;
    const s1 = new Set(arr1.map(i => i.toLowerCase()));
    const s2 = new Set(arr2.map(i => i.toLowerCase()));
    const intersection = new Set([...s1].filter(x => s2.has(x)));
    const union = new Set([...s1, ...s2]);
    return intersection.size / union.size;
};

/**
 * Simplified Cosine Similarity for text (Bio/Branch)
 * Uses keyword-based vector frequency.
 */
const cosineSimilarity = (str1 = "", str2 = "") => {
    const words1 = str1.toLowerCase().match(/\w+/g) || [];
    const words2 = str2.toLowerCase().match(/\w+/g) || [];
    
    if (words1.length === 0 || words2.length === 0) return 0;

    // O(n) frequency maps instead of O(n^2) repeated filters
    const vec1 = new Map();
    const vec2 = new Map();
    for (const w of words1) vec1.set(w, (vec1.get(w) || 0) + 1);
    for (const w of words2) vec2.set(w, (vec2.get(w) || 0) + 1);

    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;

    for (const [word, count1] of vec1.entries()) {
        mag1 += count1 * count1;
        const count2 = vec2.get(word);
        if (count2) dotProduct += count1 * count2;
    }
    for (const count2 of vec2.values()) {
        mag2 += count2 * count2;
    }

    const denom = Math.sqrt(mag1) * Math.sqrt(mag2);
    return denom > 0 ? dotProduct / denom : 0;
};

/**
 * Master Aura Chemistry (Weighted Multi-Factor KNN)
 * Heuristics for the "Best Spark"
 */
exports.calculateAuraChemistry = (currentUser, targetUser) => {
    let score = 0;
    const factors = [];

    // 1. Romantic Intent Alignment (Core Connection - Weight: 0.40)
    if (currentUser.romanticIntent && targetUser.romanticIntent) {
        if (currentUser.romanticIntent === targetUser.romanticIntent) {
            score += 0.40;
            factors.push(`Both seeking ${currentUser.romanticIntent.toLowerCase()}`);
        } else {
            // Partial compatibility mapping could exist here, defaulting to +0.10 for any spark
            score += 0.10;
        }
    }

    // 2. Aura Compatibility (Vibe Check - Weight: 0.20)
    if (currentUser.auraType && targetUser.auraType) {
        if (currentUser.auraType === targetUser.auraType) {
            score += 0.20;
            factors.push(`Matching ${currentUser.auraType} Energy`);
        } else {
            score += 0.10; // Complementary auras
        }
    }

    // 3. Interest Similarity (Jaccard - Weight: 0.25)
    const s1 = new Set((currentUser.interests || []).map(i => i.toLowerCase()));
    const s2 = new Set((targetUser.interests || []).map(i => i.toLowerCase()));
    const mutualInterests = [...s1].filter(x => s2.has(x));
    
    if (mutualInterests.length > 0) {
        factors.push(`Shared: ${mutualInterests[0]}`);
    }

    const interestSim = jaccardSimilarity(currentUser.interests, targetUser.interests);
    const hobbySim = jaccardSimilarity(currentUser.hobbies, targetUser.hobbies);
    const likesSim = jaccardSimilarity(currentUser.likes, targetUser.likes);
    const vibeSim = jaccardSimilarity(
      [...(currentUser.personality || []), ...(currentUser.thinkingWay || []), ...(currentUser.favPlaces || []), ...(currentUser.favFood || [])],
      [...(targetUser.personality || []), ...(targetUser.thinkingWay || []), ...(targetUser.favPlaces || []), ...(targetUser.favFood || [])]
    );
    score += ((interestSim + hobbySim + likesSim + vibeSim) / 4) * 0.25;

    // 4. Bio / Campus / Mood Alignment (Identity Similarity - Weight: 0.15)
    if (currentUser.branch && targetUser.branch && currentUser.branch === targetUser.branch) {
        score += 0.05;
        factors.push(`Same Branch`);
    }
    if (currentUser.mood && targetUser.mood && currentUser.mood === targetUser.mood) {
        score += 0.03;
        factors.push(`Same Mood`);
    }
    
    if (currentUser.bio && targetUser.bio) {
        const bioSim = cosineSimilarity(currentUser.bio, targetUser.bio);
        score += bioSim * 0.10;
        if (bioSim > 0.5) factors.push("Similar Vibes");
    }

    // 5. Global Quality Additive (Bonus up to 5%)
    const qualityNorm = Math.min((targetUser.globalScore || 0) / 1000, 1); 
    score += qualityNorm * 0.05;

    return {
        score: Math.min(score, 1),
        factors: factors.slice(0, 3) // Return top 3 factors
    };
};

/**
 * 2-Stage Re-ranking Algorithm
 */
exports.rankProfiles = (currentUser, profilePool) => {
    return profilePool.map(profile => {
        const { score, factors } = this.calculateAuraChemistry(currentUser, profile);
        // Convert to plain object to attach volatile score
        const profileObj = profile.toObject ? profile.toObject() : { ...profile };
        return {
            ...profileObj,
            auraChemistry: (score * 100).toFixed(1), // Percentage
            matchFactors: factors
        };
    }).sort((a, b) => b.auraChemistry - a.auraChemistry); // Sort by highest Aura Chemistry
};

/**
 * Blind Date Matching Algorithm
 * Matches opposite genders based on detailed questionnaire and availability.
 */
exports.calculateBlindDateSimilarity = (user1Answers = {}, user2Answers = {}) => {
    let score = 0;
    let totalFields = 0;

    const compareStrings = (s1, s2) => {
        if (!s1 || !s2) return 0;
        return cosineSimilarity(s1, s2);
    };

    const compareArrays = (a1, a2) => {
        if (!a1 || !a2) return 0;
        return jaccardSimilarity(a1, a2);
    };

    // Text-based fields
    const textFields = ['thoughts', 'styles', 'thinking', 'behaviour', 'ideas', 'fantasies', 'otherFavourites'];
    textFields.forEach(field => {
        score += compareStrings(user1Answers[field], user2Answers[field]);
        totalFields++;
    });

    // Array-based fields
    const arrayFields = ['interests', 'likes', 'dislikes', 'favouriteLocations', 'favouriteFood', 'cultures'];
    arrayFields.forEach(field => {
        score += compareArrays(user1Answers[field], user2Answers[field]);
        totalFields++;
    });

    return score / totalFields;
};

/**
 * Finds overlapping time slots between two users.
 */
exports.findOverlap = (availability1 = [], availability2 = []) => {
    const overlaps = [];
    availability1.forEach(slot1 => {
        availability2.forEach(slot2 => {
            const start = new Date(Math.max(new Date(slot1.start), new Date(slot2.start)));
            const end = new Date(Math.min(new Date(slot1.end), new Date(slot2.end)));
            
            // If overlap is at least 30 minutes
            if (end - start >= 30 * 60 * 1000) {
                overlaps.push({ start, end });
            }
        });
    });
    return overlaps;
};

/**
 * Generates a mock meeting location based on midpoint coordinates.
 */
exports.generateMeetingLocation = (user1Coords, user2Coords, preferredTypes = []) => {
    const midLat = (user1Coords[1] + user2Coords[1]) / 2;
    const midLng = (user1Coords[0] + user2Coords[0]) / 2;

    const type = preferredTypes.length > 0 
        ? preferredTypes[Math.floor(Math.random() * preferredTypes.length)]
        : 'Cafe';

    const names = {
        'Cafe': ['Brew & Bloom', 'Aura Beans', 'Flame Roast', 'Campus Caffeine'],
        'Mall': ['Elite Plaza', 'Radiant Square', 'Central Aura', 'Rose Galleria'],
        'Park': ['Violet Gardens', 'Midnight Meadows', 'Rosewood Park', 'Aura Green'],
        'Restaurant': ['The Flame Grill', 'Purple Palate', 'Luxe Bistro', 'Midnight Diner'],
        'Library': ['The Quiet Flame', 'Knowledge Aura', 'Elite Archives', 'Campus Study'],
        'Campus Spot': ['The Meeting Flame', 'Soulmate Square', 'Student Aura', 'Branch Point']
    };

    const typeNames = names[type] || names['Cafe'];
    const selectedName = typeNames[Math.floor(Math.random() * typeNames.length)];

    return {
        name: selectedName,
        address: `${selectedName} near Midpoint`,
        coordinates: {
            type: 'Point',
            coordinates: [midLng, midLat]
        },
        placeType: type
    };
};
