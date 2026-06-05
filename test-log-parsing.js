const parseLogDescription = (description) => {
    try {
        const parsed = JSON.parse(description);
        if (typeof parsed === 'object' && !hasOldNewStructure(parsed)) {
            const formattedItems = [];
            for (const [key, value] of Object.entries(parsed)) {
                if (value !== null && value !== undefined && value !== '') {
                    const formattedKey = formatFieldName(key);
                    const formattedValue = formatFieldValue(value);
                    formattedItems.push(`${formattedKey}: ${formattedValue}`);
                }
            }

            return formattedItems.length > 0 ? formattedItems.join('\n') : 'Stock item added';
        }
        const formattedItems = [];
        for (const [key, change] of Object.entries(parsed)) {
            if (typeof change === 'object' && change !== null) {
                const formattedKey = formatFieldName(key);
                if ('old' in change || 'new' in change) {
                    const changeObj = change;
                    const oldValue = formatFieldValue(changeObj.old);
                    const newValue = formatFieldValue(changeObj.new);
                    formattedItems.push(`${formattedKey}: ${oldValue} → ${newValue}`);
                } else {
                    const formattedValue = formatFieldValue(change);
                    formattedItems.push(`${formattedKey}: ${formattedValue}`);
                }
            } else {
                const formattedKey = formatFieldName(key);
                const formattedValue = formatFieldValue(change);
                formattedItems.push(`${formattedKey}: ${formattedValue}`);
            }
        }

        return formattedItems.length > 0 ? formattedItems.join('\n') : 'Stock item updated';
    } catch (error) {
        return description.replace(/[{}'"]/g, '').replace(/,/g, ', ');
    }
};

const hasOldNewStructure = (obj) => {
    return Object.values(obj).some(value =>
        typeof value === 'object' && value !== null && ('old' in value || 'new' in value)
    );
};

const formatFieldName = (fieldName) => {
    return fieldName
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase())
        .replace(/Id/g, 'ID');
};

const formatFieldValue = (value) => {
    if (value === null || value === undefined) {
        return 'Not Set';
    }
    if (value === '') {
        return 'Empty';
    }
    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }
    if (typeof value === 'object') {
        return JSON.stringify(value);
    }

    return String(value);
};