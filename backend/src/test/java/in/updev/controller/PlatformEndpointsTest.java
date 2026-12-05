package in.updev.controller;

import in.updev.DocumentOrganizerApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = DocumentOrganizerApplication.class)
@AutoConfigureMockMvc
public class PlatformEndpointsTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    public void testWelcomeHtmlAndJsonEndpoints() throws Exception {
        mockMvc.perform(get("/"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML))
            .andExpect(content().string(containsString("Document Organizer")));

        mockMvc.perform(get("/api"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.appName").value("Document Organizer"))
            .andExpect(jsonPath("$.endpoints.health").value("/api/health"));
    }

    @Test
    public void testHealthAndMetricsDashboardEndpoints() throws Exception {
        mockMvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", anyOf(is("UP"), is("DEGRADED"))))
            .andExpect(jsonPath("$.database.status").value("UP"));

        mockMvc.perform(get("/api/metrics/dashboard"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.jvm.heapUsedBytes").isNumber())
            .andExpect(jsonPath("$.jvm.activeThreads").isNumber())
            .andExpect(jsonPath("$.http.totalRequests").isNumber())
            .andExpect(jsonPath("$.storage.organizedSizeBytes").isNumber());

        mockMvc.perform(get("/actuator/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    public void testPricingTiersAndSelection() throws Exception {
        mockMvc.perform(get("/api/tiers"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(4)))
            .andExpect(jsonPath("$[*].id", contains("freemium", "basic", "pro", "max")));

        mockMvc.perform(post("/api/tiers/select")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tierId\":\"pro\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.activeTierId").value("pro"));

        mockMvc.perform(get("/api/tiers/current"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.activeTierId").value("pro"))
            .andExpect(jsonPath("$.tiers", hasSize(4)));

        // Reset back to freemium default
        mockMvc.perform(post("/api/tiers/select")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tierId\":\"freemium\"}"))
            .andExpect(status().isOk());
    }
}
