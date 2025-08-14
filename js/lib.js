/**
 * Debounce function to limit how often a function is executed
 * @param {Function} func - The function to debounce
 * @param {number} wait - Time to wait in milliseconds
 * @param {boolean} immediate - Whether to execute immediately on first call
 * @returns {Function} A debounced version of the function
 */
export function debounce(func, wait = 300, immediate = false) {
  let timeoutId;

  return function (...args) {
    const context = this;
    const later = function () {
      timeoutId = null;
      if (!immediate) {
        func.apply(context, args);
      }
    };

    const shouldCallNow = immediate && !timeoutId;
    clearTimeout(timeoutId);
    timeoutId = setTimeout(later, wait);

    if (shouldCallNow) {
      func.apply(context, args);
    }
  };
}