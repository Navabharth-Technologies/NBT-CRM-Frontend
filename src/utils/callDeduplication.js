export const parseCallTimestamp = (dateVal) => {
    if (!dateVal) return null;
    try {
        let d;
        if (dateVal instanceof Date) {
            d = dateVal;
        } else if (typeof dateVal === 'string') {
            const str = dateVal.trim();
            const isoLike = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;
            if (isoLike.test(str)) {
                d = new Date(str.replace(' ', 'T') + 'Z');
            } else {
                d = new Date(str);
            }
        } else {
            d = new Date(dateVal);
        }
        return isNaN(d.getTime()) ? null : d;
    } catch {
        return null;
    }
};

export const getIstDateKey = (dateVal) => {
    const d = parseCallTimestamp(dateVal);
    if (!d) return '';
    try {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(d);
    } catch {
        return '';
    }
};

export const formatCallTimeIST = (dateVal) => {
    const d = parseCallTimestamp(dateVal);
    if (!d) return '-';
    try {
        return d.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Kolkata'
        });
    } catch {
        return '-';
    }
};

export const normalizePhoneKey = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length > 10 ? digits.slice(-10) : digits;
};

/**
 * Deduplicate call history rows so each lead appears only once per IST day
 * (retaining the latest entry in the input order).
 */
export const deduplicateCallRecords = (records) => {
    if (!Array.isArray(records) || records.length === 0) return [];
    const seenHistoryIds = new Set();
    const seenKeys = new Set();
    const unique = [];

    for (const r of records) {
        if (!r) continue;
        if (r.HistoryID != null) {
            if (seenHistoryIds.has(r.HistoryID)) continue;
            seenHistoryIds.add(r.HistoryID);
        }

        const dateKey = getIstDateKey(r.CreatedAt) || 'unknown';
        const leadIdKey = r.LeadID != null ? `id:${r.LeadID}|${dateKey}` : null;

        const normName = String(r.FullName || '').trim().toLowerCase();
        const normCompany = String(r.CompanyName || '').trim().toLowerCase();
        const cleanPhone = normalizePhoneKey(r.Phone);
        const identityKey = cleanPhone
            ? `phone:${normName}|${cleanPhone}|${dateKey}`
            : (!leadIdKey ? `name:${normName}|${normCompany}|${dateKey}` : null);

        if ((leadIdKey && seenKeys.has(leadIdKey)) || (identityKey && seenKeys.has(identityKey))) {
            continue;
        }

        if (leadIdKey) seenKeys.add(leadIdKey);
        if (identityKey) seenKeys.add(identityKey);
        unique.push(r);
    }

    return unique;
};

export const findDuplicateLeadEntry = (existingLeads, { phone, fullName, companyName }) => {
    if (!Array.isArray(existingLeads) || existingLeads.length === 0) return null;
    const targetPhone = normalizePhoneKey(phone);
    const targetName = String(fullName || '').trim().toLowerCase();
    const targetCompany = String(companyName || '').trim().toLowerCase();

    return existingLeads.find((lead) => {
        if (!lead) return false;
        if (targetPhone) {
            const leadPhone = normalizePhoneKey(lead.Phone);
            const leadAlt = normalizePhoneKey(lead.AlternatePhone);
            return (leadPhone && leadPhone === targetPhone) || (leadAlt && leadAlt === targetPhone);
        }
        const leadName = String(lead.FullName || '').trim().toLowerCase();
        const leadCompany = String(lead.CompanyName || '').trim().toLowerCase();
        return Boolean(targetName && targetCompany && leadName === targetName && leadCompany === targetCompany);
    }) || null;
};

export const hasLoggedCallToday = (lead) => {
    if (!lead) return false;
    const todayKey = getIstDateKey(new Date());
    if (!todayKey) return false;

    const history = Array.isArray(lead.callHistory) ? lead.callHistory : [];
    return history.some((entry) => entry && getIstDateKey(entry.CreatedAt) === todayKey);
};

export const hasLoggedCallStatusToday = (lead, candidateStatus) => {
    const targetStatus = String(candidateStatus || '').trim().toLowerCase();
    if (!targetStatus || !lead) return false;
    const todayKey = getIstDateKey(new Date());
    if (!todayKey) return false;

    const history = Array.isArray(lead.callHistory) ? lead.callHistory : [];
    return history.some((entry) => {
        if (!entry) return false;
        const entryStatus = String(entry.Status || '').trim().toLowerCase();
        const entryDate = getIstDateKey(entry.CreatedAt);
        return entryStatus === targetStatus && entryDate === todayKey;
    });
};
