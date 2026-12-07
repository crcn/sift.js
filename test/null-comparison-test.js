const assert = require("assert");
const { default: sift } = require("../lib");

describe("relational comparisons with null", () => {
  for (const operator of ["$lt", "$lte", "$gt", "$gte"]) {
    const inclusive = operator === "$lte" || operator === "$gte";

    it(`${operator} does not coerce non-null arrays into a null comparison`, () => {
      const query = sift({ a: { [operator]: null } });
      for (const value of [
        -1,
        0,
        1,
        "",
        "1",
        false,
        {},
        [],
        [-1],
        [0],
        [1],
        [false],
        [""],
        [[0]],
      ]) {
        assert.strictEqual(query({ a: value }), false, JSON.stringify(value));
      }
    });

    it(`${operator} preserves null elements and missing-field behavior`, () => {
      const query = sift({ a: { [operator]: null } });
      for (const value of [null, undefined, [null], [0, null]]) {
        assert.strictEqual(query({ a: value }), inclusive);
      }
      assert.strictEqual(query({}), inclusive);
    });

    it(`${operator} also works in elemMatch`, () => {
      const query = sift({ a: { $elemMatch: { [operator]: null } } });
      assert.strictEqual(query({ a: [[1], [0], [-1], []] }), false);
      assert.strictEqual(query({ a: [1, null] }), inclusive);
    });
  }
});
