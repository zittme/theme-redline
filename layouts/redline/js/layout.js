(function () {
	'use strict';

	function ready(fn) {
		if (document.readyState !== 'loading') { fn(); }
		else { document.addEventListener('DOMContentLoaded', fn); }
	}

	ready(function () {

		var head = document.getElementById('rl_header');
		if (head) {
			var onScroll = function () {
				head.classList.toggle('is-stuck', window.scrollY > 40);
			};
			onScroll();
			window.addEventListener('scroll', onScroll, { passive: true });
		}

		var burger = document.getElementById('rl_burger');
		var overlay = document.getElementById('rl_overlay');
		if (burger && overlay) {
			var setMenu = function (open) {
				burger.classList.toggle('is-on', open);
				burger.setAttribute('aria-expanded', open ? 'true' : 'false');
				document.body.classList.toggle('rl-lock', open);
				if (open) {
					overlay.hidden = false;
					requestAnimationFrame(function () { overlay.classList.add('is-open'); });
				} else {
					overlay.classList.remove('is-open');
					window.setTimeout(function () {
						if (!overlay.classList.contains('is-open')) { overlay.hidden = true; }
					}, 240);
				}
			};

			burger.addEventListener('click', function () {
				setMenu(!overlay.classList.contains('is-open'));
			});
			overlay.addEventListener('click', function (e) {
				if (e.target.closest('a')) { setMenu(false); }
			});
			document.addEventListener('keydown', function (e) {
				if (e.key === 'Escape' && overlay.classList.contains('is-open')) { setMenu(false); }
			});
		}

		var searchBtn = document.getElementById('rl_search_btn');
		var searchBar = document.getElementById('rl_searchbar');
		if (searchBtn && searchBar) {
			var input = searchBar.querySelector('input[type="search"]');
			var setSearch = function (open) {
				searchBar.hidden = !open;
				searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
				if (open && input) { input.focus(); }
			};
			searchBtn.addEventListener('click', function () { setSearch(searchBar.hidden); });
			searchBar.addEventListener('click', function (e) {
				if (e.target.closest('[data-rl-search-close]')) { setSearch(false); }
			});
			searchBar.addEventListener('keydown', function (e) {
				if (e.key === 'Escape') { setSearch(false); }
			});
		}

		document.addEventListener('click', function (e) {
			if (e.target.closest('[data-rl-top]')) {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			}
		});

		var counters = document.querySelectorAll('[data-rl-count]');
		if (counters.length && 'IntersectionObserver' in window) {
			var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			var run = function (el) {
				var target = parseInt(el.getAttribute('data-rl-count'), 10);
				if (!target || reduced) { return; }
				var raw = el.textContent;
				var digits = raw.replace(/[^0-9]/g, '');
				var prefix = raw.slice(0, raw.indexOf(digits));
				var suffix = raw.slice(raw.indexOf(digits) + digits.length);
				var started = null;
				var step = function (now) {
					if (started === null) { started = now; }
					var p = Math.min(1, (now - started) / 1100);
					var eased = 1 - Math.pow(1 - p, 3);
					el.textContent = prefix + Math.round(target * eased).toLocaleString() + suffix;
					if (p < 1) { requestAnimationFrame(step); }
				};
				requestAnimationFrame(step);
			};
			var io = new IntersectionObserver(function (entries) {
				for (var i = 0; i < entries.length; i++) {
					if (entries[i].isIntersecting) {
						run(entries[i].target);
						io.unobserve(entries[i].target);
					}
				}
			}, { threshold: 0.4 });
			for (var i = 0; i < counters.length; i++) { io.observe(counters[i]); }
		}
	});
})();
