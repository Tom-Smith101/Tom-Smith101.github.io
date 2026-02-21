/**
 * Tests for the getOsFromUserAgent function defined in index.html.
 *
 * The function detects the user's platform from navigator.userAgent and:
 *  - Android: sets platform text to 'Android' and redirects to the Play Store
 *  - iPhone/iPad: sets platform text to 'iOS'
 *  - Everything else: sets platform text to 'non-Android or iOS'
 */

// Reproduce the function as it appears in index.html so tests are self-contained
// and don't depend on a build step.
function getOsFromUserAgent() {
  var userAgent = navigator.userAgent;
  var platform;

  if (userAgent.includes('Android')) {
    platform = 'Android';
    window.location.href = 'market://launch?id=com.innovationllp.traxmiles';
  } else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    platform = 'iOS';
  } else {
    platform = 'non-Android or iOS';
  }

  document.getElementById('platform').textContent = platform;
}

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

function setUserAgent(ua) {
  Object.defineProperty(navigator, 'userAgent', {
    value: ua,
    writable: true,
    configurable: true,
  });
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('getOsFromUserAgent', () => {
  beforeEach(() => {
    // Set up the DOM element the function writes to
    document.body.innerHTML = '<div id="platform"></div>';

    // Replace window.location so href assignments don't throw in jsdom
    delete window.location;
    window.location = { href: '' };
  });

  // --- Android ---

  test('detects Android device and sets platform text to "Android"', () => {
    setUserAgent(
      'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36'
    );
    getOsFromUserAgent();
    expect(document.getElementById('platform').textContent).toBe('Android');
  });

  test('redirects Android users to the Play Store', () => {
    setUserAgent('Mozilla/5.0 (Linux; Android 11; SM-G998B) AppleWebKit/537.36');
    getOsFromUserAgent();
    expect(window.location.href).toBe(
      'market://launch?id=com.innovationllp.traxmiles'
    );
  });

  // --- iOS ---

  test('detects iPhone and sets platform text to "iOS"', () => {
    setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15'
    );
    getOsFromUserAgent();
    expect(document.getElementById('platform').textContent).toBe('iOS');
  });

  test('detects iPad and sets platform text to "iOS"', () => {
    setUserAgent(
      'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15'
    );
    getOsFromUserAgent();
    expect(document.getElementById('platform').textContent).toBe('iOS');
  });

  test('does not redirect iOS users to the Play Store', () => {
    setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)');
    getOsFromUserAgent();
    expect(window.location.href).not.toBe(
      'market://launch?id=com.innovationllp.traxmiles'
    );
  });

  // --- Desktop / other ---

  test('detects Windows desktop as "non-Android or iOS"', () => {
    setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Safari/537.36'
    );
    getOsFromUserAgent();
    expect(document.getElementById('platform').textContent).toBe(
      'non-Android or iOS'
    );
  });

  test('detects macOS desktop as "non-Android or iOS"', () => {
    setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 13_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Safari/537.36'
    );
    getOsFromUserAgent();
    expect(document.getElementById('platform').textContent).toBe(
      'non-Android or iOS'
    );
  });

  test('does not redirect desktop users to the Play Store', () => {
    setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    getOsFromUserAgent();
    expect(window.location.href).not.toBe(
      'market://launch?id=com.innovationllp.traxmiles'
    );
  });

  // --- DOM update ---

  test('updates the #platform element with the detected platform', () => {
    setUserAgent('Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36');
    getOsFromUserAgent();
    const el = document.getElementById('platform');
    expect(el).not.toBeNull();
    expect(el.textContent).not.toBe('');
  });
});
