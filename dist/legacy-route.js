/* Preserve the original hash-based workbench routes after the recruiter homepage redesign. */
(()=>{const legacy=new Set(['journey','accounts','pipeline','outreach','analytics','discovery','case','evidence','resources']);function route(){if(legacy.has(location.hash.slice(1)))location.replace('workbench.html'+location.hash)}route();window.addEventListener('hashchange',route)})();
