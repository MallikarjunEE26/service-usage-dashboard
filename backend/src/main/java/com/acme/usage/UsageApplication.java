package com.acme.usage;
import org.springframework.boot.*;import org.springframework.boot.autoconfigure.*;import org.springframework.context.annotation.*;import org.springframework.core.io.ClassPathResource;import com.fasterxml.jackson.core.type.TypeReference;import com.fasterxml.jackson.databind.ObjectMapper;import java.time.LocalDate;import java.util.*;import java.util.stream.*;
@SpringBootApplication
public class UsageApplication {
 public static void main(String[] args){SpringApplication.run(UsageApplication.class,args);}
 @Bean List<UsageRecord> records(ObjectMapper mapper)throws Exception {var raw=mapper.readValue(new ClassPathResource("service-usage.json").getInputStream(),new TypeReference<List<UsageRecord>>(){});return new UsageDataNormalizer().normalize(raw);}
}
