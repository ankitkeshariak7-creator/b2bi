class DateUtil {
  static formatDate(isoDateString, useLocal = true, returnDaysDifference = false) {
    if (!isoDateString) {
      return `-`;
    }
    try {
      const date = new Date(isoDateString);
      if (date.toString() === 'Invalid Date') {
        return `-`; // TODO: Need to update
      }
      const day = String(useLocal ? date.getDate() : date.getUTCDate()).padStart(2, '0');
      const month = String((useLocal ? date.getMonth() : date.getUTCMonth()) + 1).padStart(2, '0');
      const year = useLocal ? date.getFullYear() : date.getUTCFullYear();
      const hours = String(useLocal ? date.getHours() : date.getUTCHours()).padStart(2, '0');
      const minutes = String(useLocal ? date.getMinutes() : date.getUTCMinutes()).padStart(2, '0');
      const seconds = String(useLocal ? date.getSeconds() : date.getUTCSeconds()).padStart(2, '0');
      if (returnDaysDifference) {
        const today = new Date();
        const timeDifference = date.getTime() - today.getTime();
        const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
        return daysDifference;
      }
      return `${day}/${month}/${year} | ${hours}:${minutes}:${seconds}`;
    } catch (err) {
      return ``; // TODO: Need to update
    }
  }

  static generateTimestampForDTInput({ date, time, meridiemIndicator = 'AM' }, useLocal = true) {
    if (!date || !time) {
      return '';
    }
    let [hours, minutes, seconds] = time.split(':').map(Number);
    // Adjust hours based on meridiem indicator
    if (meridiemIndicator === 'PM' && hours < 12) {
      hours += 12;
    } else if (meridiemIndicator === 'AM' && hours === 12) {
      hours = 0;
    }

    const [year, month, day] = date.split('-').map(Number);
    const dateObj = useLocal ? new Date(year, month - 1, day, hours, minutes, seconds || 0) : new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds || 0));
    return dateObj.toISOString();
  }

  static parseTimestampForDTInput(isoString, useLocal = true, timeInputMode = 'hm') {
    if (isoString) {
      const date = new Date(isoString);
      const day = String(useLocal ? date.getDate() : date.getUTCDate()).padStart(2, '0');
      const month = String((useLocal ? date.getMonth() : date.getUTCMonth()) + 1).padStart(2, '0');
      const year = useLocal ? date.getFullYear() : date.getUTCFullYear();
      let hours = String(useLocal ? date.getHours() : date.getUTCHours()).padStart(2, '0');
      const minutes = String(useLocal ? date.getMinutes() : date.getUTCMinutes()).padStart(2, '0');
      const seconds = String(useLocal ? date.getSeconds() : date.getUTCSeconds()).padStart(2, '0');
      let meridiemIndicator = 'AM';

      if (hours >= 12) {
        meridiemIndicator = 'PM';
        if (hours > 12) {
          hours -= 12;
        }
      } else if (Number(hours) === 0) {
        hours = 12;
      }

      let time = '';
      if (timeInputMode === 'hms') {
        time = `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
      } else {
        time = `${String(hours).padStart(2, '0')}:${minutes}`;
      }

      return {
        date: `${year}-${month}-${day}`,
        time: time,
        meridiemIndicator: meridiemIndicator
      };
    } else {
      return {
        date: '',
        time: '',
        meridiemIndicator: 'AM'
      };
    }
  }

  static getFilterDateRange(timeRangeSelection, from, to, timeInputMode = 'hm') {
    if (timeRangeSelection) {
      const timeRange = {
        lastHour: 60 * 60 * 1000,
        lastDay: 24 * 60 * 60 * 1000,
        lastWeek: 7 * 24 * 60 * 60 * 1000
      };
      const dateTimeTo = new Date().toISOString();
      const now = new Date();

      const lastAgo = new Date(now.getTime() - timeRange[timeRangeSelection]);
      const dateTimeFrom = lastAgo.toISOString();
      return {
        [from]: DateUtil.parseTimestampForDTInput(dateTimeFrom, true, timeInputMode),
        [to]: DateUtil.parseTimestampForDTInput(dateTimeTo, true, timeInputMode)
      };
    } else {
      return {};
    }
  }
}
export { DateUtil };
