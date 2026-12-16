import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCoinCollected,
  applyHintRevealed,
  applyMissionScanned,
  applyMissionSolved,
  calculatePerspectiveScale,
  computeCharacterScaleMode,
  createDefaultProgress,
  decodeCaesarShift,
  getNextUnsolvedMission,
  hashMissionSeal,
  isAllMissionsSolved,
  isAutostartParam,
  isMissionAvailable,
  isValidSubscriberEmail,
  MISSION_SEAL_HASH_MAP,
  MISSION_URL_PARAM,
  normalizeSubscriberEmail,
  parseTallySubmittedMessage,
  parseUrlMissionParam,
  sanitizeProgress,
  shouldShowNewsletterGate,
  stepWalkTowards,
  validateMission1Clock,
  validateMission2Differences,
  validateMission3Caesar,
  validateMission4Safe,
  validateMission5Riddle,
  validateMission6Emblems,
} from './logic';

test('Mission 1 clock validator accepts only 04:45', () => {
  assert.equal(validateMission1Clock(4, 45), true);
  assert.equal(validateMission1Clock(5, 0), false);
  assert.equal(validateMission1Clock(4, 15), false);
  assert.equal(validateMission1Clock(16, 45), false);
});

test('Mission 2 differences requires all 4 unique valid markers', () => {
  assert.equal(
    validateMission2Differences([
      'sky-star',
      'lantern-shape',
      'crow-direction',
      'door-key',
    ]),
    true,
  );
  assert.equal(
    validateMission2Differences(['sky-star', 'sky-star', 'lantern-shape', 'crow-direction']),
    false,
  );
  assert.equal(validateMission2Differences(['sky-star', 'lantern-shape']), false);
});

test('Mission 3 Caesar cipher decodes FHQLCD -> CENIZA and accepts case-insensitive input', () => {
  assert.equal(decodeCaesarShift('FHQLCD', 3), 'CENIZA');
  assert.equal(validateMission3Caesar('ceniza'), true);
  assert.equal(validateMission3Caesar('  CENIZA  '), true);
  assert.equal(validateMission3Caesar('cenizá'), true);
  assert.equal(validateMission3Caesar('RELOJ'), false);
});

test('Mission 4 safe tumbler validator accepts only 4818', () => {
  assert.equal(validateMission4Safe([4, 8, 1, 8]), true);
  assert.equal(validateMission4Safe([4, 8, 0, 8]), false);
  assert.equal(validateMission4Safe([8, 4, 1, 4]), false);
});

test('Mission 5 riddle accepts only El Eco', () => {
  assert.equal(validateMission5Riddle('eco'), true);
  assert.equal(validateMission5Riddle('sombra'), false);
  assert.equal(validateMission5Riddle('tiempo'), false);
  assert.equal(validateMission5Riddle('campana'), false);
  assert.equal(validateMission5Riddle(null), false);
});

test('Mission 6 emblem sequence requires Pluma -> Llave -> Reloj -> Cuervo', () => {
  assert.equal(
    validateMission6Emblems(['pluma', 'llave', 'reloj', 'cuervo']),
    true,
  );
  assert.equal(
    validateMission6Emblems(['cuervo', 'llave', 'reloj', 'pluma']),
    false,
  );
  assert.equal(validateMission6Emblems(['pluma', 'llave', 'reloj']), false);
});

test('URL parameter parser requires opaque ?sello= token and rejects guessable ?mision=1..6', () => {
  assert.equal(MISSION_URL_PARAM, 'sello');
  assert.equal(Object.keys(MISSION_SEAL_HASH_MAP).length, 6);
  assert.deepEqual(
    Object.values(MISSION_SEAL_HASH_MAP).sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6],
  );
  // Old guessable numeric query params must no longer unlock anything
  assert.equal(parseUrlMissionParam('?mision=1'), null);
  assert.equal(parseUrlMissionParam('?mision=6'), null);
  assert.equal(parseUrlMissionParam('?mission=1'), null);
  assert.equal(parseUrlMissionParam('?sello=1'), null);
  assert.equal(parseUrlMissionParam('?sello=invalidtoken123'), null);
  assert.equal(parseUrlMissionParam(''), null);
  assert.equal(hashMissionSeal('test-token').length, 32);
  assert.equal(isAutostartParam('?autostart=1'), true);
  assert.equal(isAutostartParam('?sello=invalidtoken123'), false);
});

test('Progress state transitions track solved missions, hints, coins, and 6/6 completion', () => {
  let state = createDefaultProgress();
  assert.equal(state.hintCoins, 3);
  assert.equal(getNextUnsolvedMission(state.solvedMissions), 1);

  state = applyMissionSolved(state, 3);
  state = applyMissionSolved(state, 1);
  state = applyMissionSolved(state, 1); // idempotent
  assert.deepEqual(state.solvedMissions, [1, 3]);
  assert.equal(getNextUnsolvedMission(state.solvedMissions), 2);
  assert.equal(isAllMissionsSolved(state.solvedMissions), false);

  state = applyHintRevealed(state, 2, 1);
  assert.equal(state.hintsRevealed[2], 1);
  assert.equal(state.hintCoins, 2);

  state = applyCoinCollected(state, 'c1-a');
  state = applyCoinCollected(state, 'c1-a'); // idempotent
  assert.equal(state.hintCoins, 3);
  assert.deepEqual(state.collectedCoins, ['c1-a']);

  for (const id of [2, 4, 5, 6] as const) {
    state = applyMissionSolved(state, id);
  }
  assert.equal(isAllMissionsSolved(state.solvedMissions), true);
  assert.equal(getNextUnsolvedMission(state.solvedMissions), null);
});

test('Perspective scale grows toward foreground and walk stepper converges smoothly', () => {
  const farScale = calculatePerspectiveScale(0.3);
  const nearScale = calculatePerspectiveScale(0.85);
  assert.ok(nearScale > farScale);

  const step1 = stepWalkTowards({ x: 0.2, y: 0.5 }, { x: 0.6, y: 0.5 }, 0.4, 0.5);
  assert.equal(step1.arrived, false);
  assert.equal(step1.facing, 1);
  assert.ok(Math.abs(step1.position.x - 0.4) < 1e-6);

  const step2 = stepWalkTowards(step1.position, { x: 0.6, y: 0.5 }, 0.4, 0.5);
  assert.equal(step2.arrived, true);
  assert.ok(Math.abs(step2.position.x - 0.6) < 1e-6);
});

test('sanitizeProgress gracefully handles malformed persisted JSON', () => {
  const cleaned = sanitizeProgress({
    solvedMissions: [1, 99, 'bad', 2, 2],
    scannedMissions: [1, 'x', 2, 7],
    currentScene: 4,
    hintCoins: -5,
  });
  assert.deepEqual(cleaned.solvedMissions, [1, 2]);
  assert.deepEqual(cleaned.scannedMissions, [1, 2]);
  assert.equal(cleaned.currentScene, 4);
  assert.equal(cleaned.hintCoins, 0);
});

test('QR scan + sequential mission unlock enforces previous completion and QR scan', () => {
  let state = createDefaultProgress();
  // Level 1 is locked until scanned via QR (?mision=1)
  assert.equal(isMissionAvailable(1, state.solvedMissions, state.scannedMissions), false);
  assert.equal(isMissionAvailable(2, state.solvedMissions, state.scannedMissions), false);

  // Scanning QR 2 before solving 1 does NOT unlock 2
  state = applyMissionScanned(state, 2);
  assert.equal(isMissionAvailable(2, state.solvedMissions, state.scannedMissions), false);

  // Scanning QR 1 unlocks 1
  state = applyMissionScanned(state, 1);
  state = applyMissionScanned(state, 1); // idempotent
  assert.deepEqual(state.scannedMissions, [1, 2]);
  assert.equal(isMissionAvailable(1, state.solvedMissions, state.scannedMissions), true);

  // Solving 1 now unlocks 2 because 2 was already scanned
  state = applyMissionSolved(state, 1);
  assert.equal(isMissionAvailable(2, state.solvedMissions, state.scannedMissions), true);
  // 3 remains locked even though 2 is solved? Wait: 2 isn't solved yet and 3 isn't scanned
  assert.equal(isMissionAvailable(3, state.solvedMissions, state.scannedMissions), false);

  // Solving 2 without scanning 3 still keeps 3 locked
  state = applyMissionSolved(state, 2);
  assert.equal(isMissionAvailable(3, state.solvedMissions, state.scannedMissions), false);

  // Scanning 3 unlocks 3
  state = applyMissionScanned(state, 3);
  assert.equal(isMissionAvailable(3, state.solvedMissions, state.scannedMissions), true);
});

test('Subscriber email validation and newsletter entry gate visibility work cleanly', () => {
  assert.equal(normalizeSubscriberEmail('  Lector@Ejemplo.COM  '), 'lector@ejemplo.com');
  assert.equal(isValidSubscriberEmail('lector@ejemplo.com'), true);
  assert.equal(isValidSubscriberEmail('  '), false);
  assert.equal(isValidSubscriberEmail('sin-arroba.com'), false);
  assert.equal(isValidSubscriberEmail('lector@sinpunto'), false);

  assert.equal(shouldShowNewsletterGate(null), true);
  assert.equal(shouldShowNewsletterGate(''), true);
  assert.equal(shouldShowNewsletterGate('invalid'), true);
  assert.equal(shouldShowNewsletterGate('lector@ejemplo.com'), false);
});

test('Character scale mode returns to normal on map or after reset', () => {
  assert.equal(computeCharacterScaleMode('map', false), 'normal');
  assert.equal(computeCharacterScaleMode('map', true), 'normal');
  assert.equal(computeCharacterScaleMode(1, false), 'normal');
  assert.equal(computeCharacterScaleMode(1, true), 'completed-scene');
});

test('parseTallySubmittedMessage extracts email from Tally.FormSubmitted payload', () => {
  assert.deepEqual(parseTallySubmittedMessage('hello'), {
    submitted: false,
    email: null,
  });
  assert.deepEqual(
    parseTallySubmittedMessage({
      event: 'Tally.FormSubmitted',
      payload: { formId: 'otherForm', fields: [] },
    }),
    { submitted: false, email: null },
  );
  assert.deepEqual(
    parseTallySubmittedMessage(
      JSON.stringify({
        event: 'Tally.FormSubmitted',
        payload: {
          formId: 'dbdxXo',
          fields: [
            {
              id: 'fa6cc2d4',
              type: 'INPUT_EMAIL',
              answer: { value: '  Lector@Oakhaven.es ' },
            },
          ],
        },
      }),
    ),
    { submitted: true, email: 'lector@oakhaven.es' },
  );
});
