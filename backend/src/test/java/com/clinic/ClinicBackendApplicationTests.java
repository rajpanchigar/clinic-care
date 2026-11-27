package com.clinic;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:testclinicdb;DB_CLOSE_DELAY=-1")
class ClinicBackendApplicationTests {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void fullClinicFlowWorksEndToEnd() throws Exception {
        // 1. Register patient
        String patientPayload = """
            {
              "name": "Vikram Desai",
              "gender": "Male",
              "age": 41,
              "phone": "9900112233"
            }
            """;

        MvcResult patientRes = mockMvc.perform(post("/api/patients")
                .contentType(MediaType.APPLICATION_JSON)
                .content(patientPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name", is("Vikram Desai")))
            .andReturn();

        String patientJson = patientRes.getResponse().getContentAsString();
        Long patientId = Long.valueOf(patientJson.replaceAll(".*\"id\":(\\d+).*", "$1"));

        // Search patient by phone
        mockMvc.perform(get("/api/patients").param("query", "990011"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].name", hasItem("Vikram Desai")));

        // 2. Book appointment for today
        String apptTime = LocalDateTime.now().withHour(15).withMinute(30).withSecond(0).withNano(0)
            .format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        String apptPayload = """
            {
              "patientId": %d,
              "doctorName": "Dr. Meera Nair",
              "appointmentTime": "%s"
            }
            """.formatted(patientId, apptTime);

        MvcResult apptRes = mockMvc.perform(post("/api/appointments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(apptPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status", is("BOOKED")))
            .andReturn();

        String apptJson = apptRes.getResponse().getContentAsString();
        Long apptId = Long.valueOf(apptJson.replaceAll(".*\"id\":(\\d+).*", "$1"));

        // List today's appointments
        mockMvc.perform(get("/api/appointments").param("scope", "today"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].patientName", hasItem("Vikram Desai")));

        // 3. Complete consultation
        String consultPayload = """
            {
              "appointmentId": %d,
              "bloodPressure": "124/82 mmHg",
              "temperature": "98.8 °F",
              "notes": "Routine checkup completed. Vitals stable."
            }
            """.formatted(apptId);

        mockMvc.perform(post("/api/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(consultPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.bloodPressure", is("124/82 mmHg")));

        // Duplicate consultation should return 409 Conflict
        mockMvc.perform(post("/api/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(consultPayload))
            .andExpect(status().isConflict());

        // View completed consultations for patient
        mockMvc.perform(get("/api/consultations/patient/{patientId}", patientId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].notes", is("Routine checkup completed. Vitals stable.")));

        // 4. Verify appointment status changed to COMPLETED & report summary works
        mockMvc.perform(get("/api/appointments/{id}", apptId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("COMPLETED")));

        mockMvc.perform(get("/api/reports/summary"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalPatients", greaterThanOrEqualTo(5)))
            .andExpect(jsonPath("$.totalCompletedConsultations", greaterThanOrEqualTo(2)));
    }
}
