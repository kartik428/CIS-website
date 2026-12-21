
const getCustomerId = () => {
    const token = localStorage.getItem("userToken");

    if (!token) return null;

    try {
        const payload = token.split(".")[1];
        const base64 = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/")
            .padEnd(Math.ceil(payload.length / 4) * 4, "=");

        const decoded = JSON.parse(atob(base64));

        return decoded.id || null;
    } catch (error) {
        console.error("Invalid customer token:", error);
        return null;
    }
};

// Get cart key for guest or logged-in customer
export const getCartKey = () => {
    const customerId = getCustomerId();

    return customerId
        ? `quotationItems_${customerId}`
        : "quotationItems";
};

// Get cart items
export const getCartItems = () => {
    try {
        return JSON.parse(
            localStorage.getItem(getCartKey()) || "[]"
        );
    } catch {
        return [];
    }
};

// Save cart items
export const saveCartItems = (items) => {
    localStorage.setItem(
        getCartKey(),
        JSON.stringify(items)
    );

    window.dispatchEvent(new Event("cartUpdated"));
};

// Clear cart after successful booking
export const clearCart = (key = getCartKey()) => {
    localStorage.removeItem(key);

    window.dispatchEvent(new Event("cartUpdated"));
};

export { getCustomerId };
