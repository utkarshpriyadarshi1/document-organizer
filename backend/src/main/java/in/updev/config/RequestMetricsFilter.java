package in.updev.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Lightweight servlet filter capturing HTTP request counts, 5xx failures,
 * and cumulative request processing latency for the Health & Metrics Dashboard.
 */
@Component
public class RequestMetricsFilter extends OncePerRequestFilter {

    private final AtomicLong totalRequests = new AtomicLong(0);
    private final AtomicLong errorRequests = new AtomicLong(0);
    private final AtomicLong totalLatencyMs = new AtomicLong(0);
    private final AtomicLong maxLatencyMs = new AtomicLong(0);

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        long start = System.currentTimeMillis();
        try {
            filterChain.doFilter(request, response);
        } finally {
            long duration = Math.max(0L, System.currentTimeMillis() - start);
            totalRequests.incrementAndGet();
            totalLatencyMs.addAndGet(duration);
            maxLatencyMs.accumulateAndGet(duration, Math::max);
            if (response.getStatus() >= 500) {
                errorRequests.incrementAndGet();
            }
        }
    }

    public long getTotalRequests() {
        return totalRequests.get();
    }

    public long getErrorRequests() {
        return errorRequests.get();
    }

    public double getAverageLatencyMs() {
        long count = totalRequests.get();
        if (count == 0) return 0.0;
        return Math.round(((double) totalLatencyMs.get() / count) * 100.0) / 100.0;
    }

    public long getMaxLatencyMs() {
        return maxLatencyMs.get();
    }
}
