const isEmptyContent = (content) => {
    const text = String(content || "")
        .replace(/<br\s*\/?>/gi, "")
        .replace(/<\/?(p|div|span)[^>]*>/gi, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/<[^>]*>/g, "")
        .trim();

    return text.length === 0;
};

module.exports = { isEmptyContent };
