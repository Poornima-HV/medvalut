package com.medvault.controller;

import com.medvault.model.MedicalRecord;
import com.medvault.service.RecordService;
import com.medvault.service.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/records")
public class RecordController {

    @Autowired
    private RecordService recordService;

    @GetMapping
    public ResponseEntity<List<MedicalRecord>> getRecords() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<MedicalRecord> records = recordService.getRecordsByUserId(userDetails.getId());
        return ResponseEntity.ok(records);
    }

    @PostMapping("/upload")
    public ResponseEntity<MedicalRecord> uploadRecord(@RequestBody MedicalRecord record) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        MedicalRecord newRecord = recordService.saveRecord(record, userDetails.getId());
        return ResponseEntity.ok(newRecord);
    }
}
