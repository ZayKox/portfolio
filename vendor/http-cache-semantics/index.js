"use strict";

const CachePolicy = require("upstream-cache-policy");

// Keep the portfolio's stricter reuse policy when upstream permits stale responses.
// The upstream version is pinned because its internal revalidation hooks are used here.
module.exports = class PortfolioCachePolicy extends CachePolicy {
  _reuseForbidden() {
    return (
      !this.storable() ||
      !!this._rescc["no-cache"] ||
      !!this._rescc["must-revalidate"] ||
      this._resHeaders.vary?.split(",").some((field) => field.trim() === "*") ||
      (this._isShared &&
        (!!this._rescc["proxy-revalidate"] ||
          (!!this._resHeaders["set-cookie"] && !this._rescc.public && !this._rescc.immutable)))
    );
  }

  evaluateRequest(request) {
    if (!this._reuseForbidden()) return super.evaluateRequest(request);
    this._assertRequestHasHeaders(request);
    return this._evaluateRequestMissResult(request);
  }

  _useStaleIfError() {
    return !this._reuseForbidden() && super._useStaleIfError();
  }

  useStaleWhileRevalidate() {
    return !this._reuseForbidden() && super.useStaleWhileRevalidate();
  }
};
