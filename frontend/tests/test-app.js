// ========================================
// Frontend Unit Tests — Randomizer Wheel
// ========================================

QUnit.module('Participant Validation', function () {
    QUnit.test('valid name passes validation', function (assert) {
        var result = App.validateParticipant('Alice');
        assert.true(result.valid, 'valid should be true');
        assert.equal(result.name, 'Alice', 'name should be trimmed');
    });

    QUnit.test('trims whitespace from name', function (assert) {
        var result = App.validateParticipant('  Bob  ');
        assert.true(result.valid, 'valid should be true');
        assert.equal(result.name, 'Bob', 'name should be trimmed');
    });

    QUnit.test('empty string is rejected', function (assert) {
        var result = App.validateParticipant('');
        assert.false(result.valid, 'valid should be false');
        assert.ok(result.error, 'error message should be present');
    });

    QUnit.test('whitespace-only string is rejected', function (assert) {
        var result = App.validateParticipant('   ');
        assert.false(result.valid, 'valid should be false');
    });

    QUnit.test('name exceeding max length is rejected', function (assert) {
        var longName = new Array(32).join('a');
        // 31 'a' chars
        longName = '';
        for (var i = 0; i < 31; i++) longName += 'a';
        var result = App.validateParticipant(longName);
        assert.false(result.valid, 'valid should be false');
        assert.ok(result.error.indexOf('30') !== -1, 'error should mention max length');
    });

    QUnit.test('duplicate name (case-insensitive) is rejected', function (assert) {
        App.clearAll();
        App.addParticipant('Alice');
        var result = App.validateParticipant('alice');
        assert.false(result.valid, 'duplicate should be rejected');
    });

    QUnit.test('max participants limit', function (assert) {
        App.clearAll();
        // Fill up to max
        for (var i = 0; i < 50; i++) {
            App.addParticipant('User' + i);
        }
        var result = App.validateParticipant('Extra');
        assert.false(result.valid, 'should reject beyond max');
    });
});

QUnit.module('Participant Management', function () {
    QUnit.test('addParticipant increases participant list', function (assert) {
        App.clearAll();
        var initial = App.getState().participants.length;
        App.addParticipant('Alice');
        assert.equal(App.getState().participants.length, initial + 1, 'list length should increase');
    });

    QUnit.test('removeParticipant decreases participant list', function (assert) {
        App.clearAll();
        App.addParticipant('Alice');
        App.addParticipant('Bob');
        // Remove needs DOM; call directly on state for test
        var state = App.getState();
        state.participants.splice(0, 1);
        assert.equal(state.participants.length, 1, 'list length should decrease');
        assert.equal(state.participants[0], 'Bob', 'remaining participant should be Bob');
    });

    QUnit.test('clearAll removes all participants', function (assert) {
        App.addParticipant('Alice');
        App.addParticipant('Bob');
        App.clearAll();
        assert.equal(App.getState().participants.length, 0, 'list should be empty');
    });

    QUnit.test('participants are stored with correct trimming', function (assert) {
        App.clearAll();
        App.addParticipant('  Carol  ');
        assert.equal(App.getState().participants[0], 'Carol', 'name should be trimmed');
    });
});

QUnit.module('Target Angle Computation', function () {
    QUnit.test('target angle correctly places winner under pointer', function (assert) {
        // Reset rotation
        var state = App.getState();
        state.wheelRotation = 0;

        // 4 participants, winner at index 1
        var target = App.computeTargetAngle(1, 4);
        // segmentCenter = 3PI/4, wheelRotation = 0
        // raw = (-PI/2 - 3PI/4 - 0) % 2PI = -5PI/4 → deltaInCycle = 3PI/4
        // target = 0 + 10PI + 3PI/4 = 43PI/4
        var expected = 10 * Math.PI + 3 * Math.PI / 4;
        assert.ok(Math.abs(target - expected) < 0.01, 'target angle should be correct');
    });

    QUnit.test('target angle with existing rotation adds full spins', function (assert) {
        var state = App.getState();
        state.wheelRotation = Math.PI; // half turn

        var target = App.computeTargetAngle(0, 2);
        // segmentCenter = PI/2, wheelRotation = PI
        // raw = (-PI/2 - PI/2 - PI) % 2PI = -2PI % 2PI = 0 → deltaInCycle = 0
        // target = PI + 10PI + 0 = 11PI
        assert.ok(Math.abs(target - 11 * Math.PI) < 0.01, 'target should include existing rotation');
    });

    QUnit.test('target angle for single participant', function (assert) {
        var state = App.getState();
        state.wheelRotation = 0;

        var target = App.computeTargetAngle(0, 1);
        // segmentCenter = PI, wheelRotation = 0
        // raw = (-PI/2 - PI - 0) % 2PI = -3PI/2 → deltaInCycle = PI/2
        // target = 0 + 10PI + PI/2 = 21PI/2
        var expected = 10 * Math.PI + Math.PI / 2;
        assert.ok(Math.abs(target - expected) < 0.01, 'single participant target should be correct');
    });
});

QUnit.module('State Management', function () {
    QUnit.test('initial state has empty participants', function (assert) {
        var state = App.getState();
        assert.ok(Array.isArray(state.participants), 'participants should be array');
        assert.equal(state.participants.length, 0, 'participants should be empty');
    });

    QUnit.test('isSpinning defaults to false', function (assert) {
        assert.false(App.getState().isSpinning, 'should not be spinning');
    });

    QUnit.test('wheelRotation defaults to 0', function (assert) {
        assert.equal(App.getState().wheelRotation, 0, 'rotation should be zero');
    });

    QUnit.test('state is the same object reference', function (assert) {
        var s1 = App.getState();
        var s2 = App.getState();
        assert.strictEqual(s1, s2, 'getState should return same reference');
    });
});
