class GlobalizationUtil {
  constructor(locale = 'en-US') {
    this.locale = locale.replace('_', '-');
  }

  // formatDateTime(date) {
  //   const formatter = new Intl.DateTimeFormat(this.locale, {
  //     //   year: 'numeric',
  //     //   month: 'long',
  //     //   day: 'numeric',
  //     //   hour: 'numeric',
  //     //   minute: 'numeric',
  //     //   second: 'numeric'
  //     day: '2-digit',
  //     month: '2-digit',
  //     year: 'numeric',

  //     hour: '2-digit',
  //     minute: '2-digit',
  //     second: '2-digit'
  //   });
  //   return formatter.format(date);
  // }

  formatDateTime(date, separator = ' | ') {
    const dateOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    const dateFormatter = new Intl.DateTimeFormat(this.locale, dateOptions);
    const timeFormatter = new Intl.DateTimeFormat(this.locale, timeOptions);
    const formattedDate = dateFormatter.format(date);
    const formattedTime = timeFormatter.format(date);
    return `${formattedDate}${separator}${formattedTime}`;
  }

  formatNumber(number) {
    const formatter = new Intl.NumberFormat(this.locale);
    return formatter.format(number);
  }

  formatCurrency(amount, currency) {
    const formatter = new Intl.NumberFormat(this.locale, {
      style: 'currency',
      currency: currency
    });
    return formatter.format(amount);
  }
}

export { GlobalizationUtil };
